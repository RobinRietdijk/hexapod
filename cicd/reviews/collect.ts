/**
 * Collects what each reviewer may see, in out/reviews/<name of the review>/.
 *
 * Must run on the commit in which GitHub merged the pull request with main. The commit before it is then main.
 */
import { appendFileSync, copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  listChangedFiles, listFiles, MAIN_FOLDER, readDiff, readTextFile, readTextFileOnMain, type ChangedFile,
} from '../repository.ts';
import {
  chooseReviews, describePageChanges, isCode, isSpecPage, isVisible, makeVisibleText, type ReviewName,
} from './selection.ts';

const OUTPUT_FOLDER = join(MAIN_FOLDER, 'out/reviews');

/** Writes a text file, and creates its folder when needed. */
function writeTextFile(fullPath: string, text: string): void {
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, text);
}

/** Returns one line per changed file that the reviewer may see. A line about a page with specs also says what changed. */
function describeChangedFiles(changedFiles: ChangedFile[]): string {
  const lines = changedFiles.map(({ filePath, status }) => {
    if (!isSpecPage(filePath)) return `${filePath} (${status})`;
    const oldPageText = status === 'added' ? '' : readTextFileOnMain(filePath);
    const newPageText = status === 'deleted' ? '' : readTextFile(filePath);
    const pageChanges = describePageChanges(oldPageText, newPageText);
    return `${filePath} (${status}): ${pageChanges.join(', ') || 'only the history of specs'}`;
  });
  return `${lines.join('\n')}\n`;
}

/** Creates the folder for one reviewer: the instructions, and apart from those the files it may see. */
function collectReview(reviewName: ReviewName, changedFiles: ChangedFile[]): void {
  const reviewFolder = join(OUTPUT_FOLDER, reviewName);
  const visibleFolder = join(reviewFolder, 'files');
  for (const filePath of listFiles().filter(filePath => isVisible(reviewName, filePath))) {
    writeTextFile(join(visibleFolder, filePath), makeVisibleText(filePath, readTextFile(filePath)));
  }
  const visibleChanges = changedFiles.filter(({ filePath }) => isVisible(reviewName, filePath));
  writeTextFile(join(visibleFolder, 'changed-files.txt'), describeChangedFiles(visibleChanges));
  if (reviewName === 'spec-check') {
    const changedCodePaths = changedFiles.map(({ filePath }) => filePath).filter(isCode);
    writeTextFile(join(visibleFolder, 'changes.diff'), readDiff(changedCodePaths));
  }
  copyFileSync(join(import.meta.dirname, 'prompts', `${reviewName}.md`), join(reviewFolder, 'prompt.md'));
}

rmSync(OUTPUT_FOLDER, { recursive: true, force: true });
const changedFiles = listChangedFiles();
const reviewNames = chooseReviews(changedFiles);
for (const reviewName of reviewNames) collectReview(reviewName, changedFiles);
console.log(`Reviews: ${reviewNames.join(', ') || 'none, because no code or specs changed'}`);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `reviews=${JSON.stringify(reviewNames)}\n`);
}
