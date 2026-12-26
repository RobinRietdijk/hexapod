/** Tests for selection.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isVisible, makeVisibleText, needsReview } from './selection.ts';

const SPEC_PATH = 'documents/spec/safety.adoc';

const PAGE_WITH_HISTORY = `=== HEX.SAFE.001: Title

It must stop.

.History
[%collapsible]
====
2026-01-01:: A reason
====

=== HEX.SAFE.002: Title
`;

const PAGE_WITHOUT_HISTORY = `=== HEX.SAFE.001: Title

It must stop.
${'\n'.repeat(7)}=== HEX.SAFE.002: Title
`;

test('files that explain the choices in the project are hidden', () => {
  const hiddenPaths = [
    'CLAUDE.md', 'software/CLAUDE.md', 'CLAUDE.local.md', '.claude/skills/code/SKILL.md', 'cad/.claude/tool.py',
    'documents/project/roadmap.md', 'documents/project/tool.py',
  ];
  for (const filePath of hiddenPaths) assert.equal(isVisible(filePath), false, filePath);
});

test('all other files are visible', () => {
  const visiblePaths = ['README.md', 'cad/leg/README.md', SPEC_PATH, 'software/src/lib.rs', '.github/workflows/rules.yml'];
  for (const filePath of visiblePaths) assert.equal(isVisible(filePath), true, filePath);
});

test('code, specs and settings get a review', () => {
  const reviewedPaths = [SPEC_PATH, 'software/src/lib.rs', 'pnpm-lock.yaml', '.github/workflows/rules.yml', 'pcb/BOM.csv'];
  for (const filePath of reviewedPaths) assert.equal(needsReview([filePath]), true, filePath);
  assert.equal(needsReview(['README.md', 'software/src/lib.rs']), true);
});

test('only READMEs, images or hidden files get no review', () => {
  assert.equal(needsReview(['cad/leg/README.md', 'cad/leg/images/leg.png', 'stl/leg/femur.stl', '.claude/tool.ts']), false);
});

test('empty lines replace the history of a spec, and nothing else changes', () => {
  assert.equal(makeVisibleText(SPEC_PATH, PAGE_WITH_HISTORY), PAGE_WITHOUT_HISTORY);
});

test('code stays the same, also when it contains a history', () => {
  assert.equal(makeVisibleText('cicd/specs/specs.test.ts', PAGE_WITH_HISTORY), PAGE_WITH_HISTORY);
});
