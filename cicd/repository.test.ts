/** Tests for repository.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseChangedFile } from './repository.ts';

test('added, changed and deleted files are told apart', () => {
  assert.deepEqual(parseChangedFile('A\tcad/new part.py'), { filePath: 'cad/new part.py', status: 'added' });
  assert.deepEqual(parseChangedFile('M\tREADME.md'), { filePath: 'README.md', status: 'changed' });
  assert.deepEqual(parseChangedFile('D\told.ts'), { filePath: 'old.ts', status: 'deleted' });
});
