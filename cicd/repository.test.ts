/** Tests for repository.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readChangedFile } from './repository.ts';

test('added, changed and deleted files are told apart', () => {
  assert.deepEqual(readChangedFile('A\tcad/new part.py'), { filePath: 'cad/new part.py', status: 'added' });
  assert.deepEqual(readChangedFile('M\tREADME.md'), { filePath: 'README.md', status: 'changed' });
  assert.deepEqual(readChangedFile('D\told.ts'), { filePath: 'old.ts', status: 'deleted' });
});
