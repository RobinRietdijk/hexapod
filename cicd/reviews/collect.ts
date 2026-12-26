/**
 * Collects what the reviewer gets, in out/review/: its instructions, the goal of the pull request, the diff, and the files
 * it may see.
 *
 * Must run on the commit in which GitHub merged the pull request with main. The commit before it is then main.
 */
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  compareFolders, listChangedFiles, listFiles, MAIN_FOLDER, readFile, readFileOnMain, type ChangedFile,
} from '../repository.ts';
import { collectGoalPages } from './goal.ts';
import { isVisible, makeVisibleText } from './selection.ts';

const OUTPUT_FOLDER = join(MAIN_FOLDER, 'out/review');
const VISIBLE_FOLDER = join(OUTPUT_FOLDER, 'files');

/** Writes a file as the reviewer may see it, and creates its folder when needed. */
function writeVisibleFile(folderPath: string, filePath: string, content: Buffer): void {
  const fullPath = join(folderPath, filePath);
  const visibleText = makeVisibleText(filePath, content.toString());
  const isUnchanged = visibleText === content.toString();
  mkdirSync(dirname(fullPath), { recursive: true });
  // Writing the original keeps files that are not text intact.
  writeFileSync(fullPath, isUnchanged ? content : visibleText);
}

/** Returns the diff between the visible version of the changed files on main and in the pull request. */
function createVisibleDiff(changedFiles: ChangedFile[]): string {
  const comparisonFolder = join(MAIN_FOLDER, 'out/review-comparison');
  rmSync(comparisonFolder, { recursive: true, force: true });
  for (const folderName of ['a', 'b']) mkdirSync(join(comparisonFolder, folderName), { recursive: true });
  for (const { filePath, status } of changedFiles) {
    if (status !== 'added') writeVisibleFile(join(comparisonFolder, 'a'), filePath, readFileOnMain(filePath));
    if (status !== 'deleted') writeVisibleFile(join(comparisonFolder, 'b'), filePath, readFile(filePath));
  }
  return compareFolders(comparisonFolder, 'a', 'b');
}

rmSync(OUTPUT_FOLDER, { recursive: true, force: true });
const changedFiles = listChangedFiles().filter(({ filePath }) => isVisible(filePath));
const visibleDiff = createVisibleDiff(changedFiles);
if (visibleDiff === '') throw new Error('There is nothing to review: the reviewer may not see any of the changes.');
for (const filePath of listFiles().filter(isVisible)) {
  writeVisibleFile(join(VISIBLE_FOLDER, 'repo'), filePath, readFile(filePath));
}
writeFileSync(join(VISIBLE_FOLDER, 'changes.diff'), visibleDiff);
// Without GitHub, there is no pull request to read.
const goalPages = process.env.GITHUB_EVENT_PATH ? collectGoalPages(process.env.GITHUB_EVENT_PATH) : new Map<string, string>();
for (const [fileName, pageText] of goalPages) writeFileSync(join(VISIBLE_FOLDER, fileName), pageText);
copyFileSync(join(import.meta.dirname, 'prompt.md'), join(OUTPUT_FOLDER, 'prompt.md'));
console.log(`Review of ${changedFiles.length} changed files`);
