/** Reads files from the repo. Every path is relative to the main folder and has forward slashes. */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const MAIN_FOLDER = join(import.meta.dirname, '..');

/** The text of every page, by the path of its file. */
export type Pages = Map<string, string>;

/** A file that a pull request changes. */
export interface ChangedFile {
  filePath: string;
  status: 'added' | 'changed' | 'deleted';
}

/** Runs a git command in the main folder and returns its output. */
function readGitOutput(...gitArguments: string[]): string {
  const maxBuffer = 100 * 1024 * 1024;
  return execFileSync('git', gitArguments, { cwd: MAIN_FOLDER, encoding: 'utf8', maxBuffer });
}

/** Runs a git command in the main folder and returns the lines of its output. */
function runGit(...gitArguments: string[]): string[] {
  return readGitOutput(...gitArguments).split('\n').filter(line => line !== '');
}

/** Returns whether a file exists. */
export function fileExists(filePath: string): boolean {
  const fullPath = join(MAIN_FOLDER, filePath);
  return existsSync(fullPath) && statSync(fullPath).isFile();
}

/** Returns the text of a file, with the same line endings on every computer. */
export function readTextFile(filePath: string): string {
  return readFileSync(join(MAIN_FOLDER, filePath), 'utf8').replaceAll('\r\n', '\n');
}

/** Returns the paths of the files that match the patterns: those in git, and new ones that git does not ignore. */
export function listFiles(...patterns: string[]): string[] {
  const filePaths = runGit('ls-files', '--cached', '--others', '--exclude-standard', '--', ...patterns);
  return [...new Set(filePaths)].filter(fileExists);
}

/** Returns the text without its code blocks. */
export function removeCodeBlocks(text: string): string {
  return text.replace(/^----$.*?^----$/gms, '');
}

/** Returns the AsciiDoc pages in a folder, without their code blocks. */
export function readPages(folderPath: string): Pages {
  const pagePaths = listFiles(`${folderPath}/*.adoc`);
  return new Map(pagePaths.map(pagePath => [pagePath, removeCodeBlocks(readTextFile(pagePath))]));
}

/** Returns the files that differ between the commit before this one and this one. */
export function listChangedFiles(): ChangedFile[] {
  return runGit('diff', '--name-status', '--no-renames', 'HEAD^1', 'HEAD').map(line => {
    const [letter, filePath = ''] = line.split('\t');
    return { filePath, status: letter === 'A' ? 'added' : letter === 'D' ? 'deleted' : 'changed' };
  });
}

/** Returns the text that a file had in the commit before this one. */
export function readOldTextFile(filePath: string): string {
  return readGitOutput('show', `HEAD^1:${filePath}`).replaceAll('\r\n', '\n');
}

/** Returns the changed lines of these files, as shown by git diff. */
export function readChanges(filePaths: string[]): string {
  return readGitOutput('diff', '--no-renames', 'HEAD^1', 'HEAD', '--', ...filePaths);
}
