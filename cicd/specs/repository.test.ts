/** Tests for repository.ts. They search this file itself. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFilesWith } from './repository.ts';

const UNIQUE_TEXT = 'this text is only in repository.test.ts';

test('a file with the text is found', () => {
  assert.deepEqual([...readFilesWith([UNIQUE_TEXT], []).keys()], ['cicd/specs/repository.test.ts']);
});

test('an excluded folder is not searched', () => {
  assert.equal(readFilesWith([UNIQUE_TEXT], ['cicd/specs']).size, 0);
});

test('an excluded type of file is not searched', () => {
  assert.equal(readFilesWith([UNIQUE_TEXT], ['*.ts']).size, 0);
});

test('without a text to search for, no file is found', () => {
  assert.equal(readFilesWith([], []).size, 0);
});
