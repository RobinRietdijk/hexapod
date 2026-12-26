/** Tests for selection.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChangedFile } from '../repository.ts';
import { chooseReviews, findChangedSpecCodes, isVisible, removeHistory } from './selection.ts';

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

.History
[%collapsible]
====
2026-01-01:: ${change}
====
`;
}

test('changed code gets a cold read and a spec check', () => {
  assert.deepEqual(chooseReviews([createChange(CODE_PATH)]), ['cold-read', 'spec-check']);
});

test('changed specs get a spec read', () => {
  assert.deepEqual(chooseReviews([createChange(SPEC_PATH)]), ['spec-read']);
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

test('the history is removed from every spec, and nothing else', () => {
  const pageText = createSpec('HEX.SAFE.001', 'It must stop.', 'Reason one')
    + createSpec('HEX.SAFE.002', 'It must hold.', 'Reason two');
  const visibleText = removeHistory(pageText);
  assert.doesNotMatch(visibleText, /History|Reason/);
  assert.match(visibleText, /It must stop\.[^]*HEX\.SAFE\.002[^]*It must hold\./);
});

test('new and changed specs are found, and a spec with only another history is not', () => {
  const oldPageText = createSpec('HEX.SAFE.001', 'Same.', 'Old') + createSpec('HEX.SAFE.002', 'Before.', 'Old');
  const newPageText = createSpec('HEX.SAFE.001', 'Same.', 'New') + createSpec('HEX.SAFE.002', 'After.', 'Old')
    + createSpec('HEX.SAFE.003', 'Added.', 'New');
  assert.deepEqual(findChangedSpecCodes(oldPageText, newPageText), ['HEX.SAFE.002', 'HEX.SAFE.003']);
});
