/** Tests for selection.ts. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { ChangedFile } from '../repository.ts';
import { chooseReviews, describePageChanges, isCode, isVisible, makeVisibleText } from './selection.ts';

const CODE_PATH = 'software/controller/src/lib.rs';
const SPEC_PATH = 'documents/spec/safety.adoc';
const HIDDEN_PATHS = [
  'CLAUDE.md',
  'README.md',
  'cad/leg/README.md',
  'cicd/reviews/prompts/cold-read.md',
  '.claude/skills/code/SKILL.md',
  '.claude/skills/docs/scripts/check.ts',
  'documents/project/roadmap.md',
  'documents/project/notes.adoc',
  'documents/project/tool.py',
  'cad/.claude/tool.py',
];

/** Returns a changed file with this path. */
function createChange(filePath: string): ChangedFile {
  return { filePath, status: 'changed' };
}

/** Returns a spec in the format of the pages. */
function createSpec(specCode: string, demand: string, change: string): string {
  return `[id=${specCode},status=new,revision=2026-01-01,parents=""]
=== ${specCode}: Title

${demand}

The reason for the spec.

.History
[%collapsible]
====
2026-01-01:: ${change}
====
`;
}

test('code, tests and the files that build them are code', () => {
  const codePaths = [
    CODE_PATH, 'cad/leg/build_leg.py', 'cicd/reviews/selection.test.ts', 'documents/spec/build/find.js',
    'documents/spec/build/print.css',
    'Cargo.toml', 'cicd/package.json', 'cicd/tsconfig.json', '.github/workflows/rules.yml',
  ];
  for (const codePath of codePaths) assert.equal(isCode(codePath), true, codePath);
});

test('changed code gets a cold read and a spec check', () => {
  assert.deepEqual(chooseReviews([createChange(CODE_PATH)]), ['cold-read', 'spec-check']);
});

test('changed specs get a spec read', () => {
  assert.deepEqual(chooseReviews([createChange(SPEC_PATH)]), ['spec-read']);
});

test('changed code and specs together get all reviews, and each has instructions', () => {
  const reviewNames = chooseReviews([createChange(CODE_PATH), createChange(SPEC_PATH)]);
  assert.deepEqual(reviewNames, ['cold-read', 'spec-check', 'spec-read']);
  for (const reviewName of reviewNames) {
    assert.ok(existsSync(join(import.meta.dirname, 'prompts', `${reviewName}.md`)), reviewName);
  }
});

test('other changes get no review', () => {
  assert.deepEqual(chooseReviews(HIDDEN_PATHS.map(createChange)), []);
});

test('no reviewer sees the choices and explanations of the project', () => {
  for (const hiddenPath of HIDDEN_PATHS) {
    assert.equal(isVisible('cold-read', hiddenPath), false, hiddenPath);
    assert.equal(isVisible('spec-check', hiddenPath), false, hiddenPath);
    assert.equal(isVisible('spec-read', hiddenPath), false, hiddenPath);
  }
});

test('only the spec check sees both code and specs', () => {
  assert.deepEqual([CODE_PATH, SPEC_PATH].map(filePath => isVisible('cold-read', filePath)), [true, false]);
  assert.deepEqual([CODE_PATH, SPEC_PATH].map(filePath => isVisible('spec-read', filePath)), [false, true]);
  assert.deepEqual([CODE_PATH, SPEC_PATH].map(filePath => isVisible('spec-check', filePath)), [true, true]);
});

test('empty lines replace the history of every spec, and nothing else changes', () => {
  const pageText = createSpec('HEX.SAFE.001', 'It must stop.', 'Reason one')
    + createSpec('HEX.SAFE.002', 'It must hold.', 'Reason two');
  const expectedText = `[id=HEX.SAFE.001,status=new,revision=2026-01-01,parents=""]
=== HEX.SAFE.001: Title

It must stop.

The reason for the spec.
${'\n'.repeat(6)}[id=HEX.SAFE.002,status=new,revision=2026-01-01,parents=""]
=== HEX.SAFE.002: Title

It must hold.

The reason for the spec.
${'\n'.repeat(6)}`;
  assert.equal(makeVisibleText(SPEC_PATH, pageText), expectedText);
});

test('code stays the same, also when it contains a history', () => {
  const codeText = createSpec('HEX.SAFE.001', 'It must stop.', 'Reason');
  assert.equal(makeVisibleText(CODE_PATH, codeText), codeText);
});

test('new and changed specs are found, and a spec with only another history is not', () => {
  const oldPageText = createSpec('HEX.SAFE.001', 'Same.', 'Old') + createSpec('HEX.SAFE.002', 'Before.', 'Old');
  const newPageText = createSpec('HEX.SAFE.001', 'Same.', 'New') + createSpec('HEX.SAFE.002', 'After.', 'Old')
    + createSpec('HEX.SAFE.003', 'Added.', 'New');
  assert.deepEqual(describePageChanges(oldPageText, newPageText), ['HEX.SAFE.002', 'HEX.SAFE.003']);
});

test('a new chapter does not change the spec above it', () => {
  const pageText = createSpec('HEX.SAFE.001', 'Same.', 'Old');
  assert.deepEqual(describePageChanges(pageText, `${pageText}\n[#walking]\n== Walking\n`), ['text outside the specs']);
});

test('a deleted spec is marked', () => {
  const oldPageText = createSpec('HEX.SAFE.001', 'Same.', 'Old') + createSpec('HEX.SAFE.002', 'Deleted.', 'Old');
  const newPageText = createSpec('HEX.SAFE.001', 'Same.', 'Old');
  assert.deepEqual(describePageChanges(oldPageText, newPageText), ['HEX.SAFE.002 (deleted)']);
});

test('the template of a spec is not a spec', () => {
  const templateText = `----\n${createSpec('HEX.TOPIC.001', 'It must ...', 'First version')}----\n`;
  assert.deepEqual(describePageChanges('', templateText), ['text outside the specs']);
});
