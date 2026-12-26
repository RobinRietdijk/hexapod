/** Tests for goal.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findIssueNumbers, formatPage } from './goal.ts';

test('issues are found in the title and the description, each one once', () => {
  assert.deepEqual(findIssueNumbers('GH-43: Add a stop key', 'Closes #43\n\nPart of #9, fixes GH-12.'), [43, 9, 12]);
});

test('other numbers are not issues of the pull request', () => {
  assert.deepEqual(findIssueNumbers('Correct a typo', 'See #7 and HEX.SAFE.002. #40 also changes this file.'), []);
});

test('hidden comments are left out of a page', () => {
  assert.equal(formatPage({ title: 'Title', body: '<!-- hidden\ntext -->\nThe goal.\n' }), '# Title\n\nThe goal.\n');
});

test('a page says so when there is no description', () => {
  assert.equal(formatPage({ title: 'Title', body: null }), '# Title\n\nThere is no description.\n');
});
