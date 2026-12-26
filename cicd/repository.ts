/** Reads files from the repo. Every path is relative to the main folder and has forward slashes. */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const MAIN_FOLDER = join(import.meta.dirname, '..');

/** The version of main in the commit in which GitHub merged a pull request with main. */
const MAIN_COMMIT = 'HEAD^1';

/** The most output that a git command may give: 100 MiB. */
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024;

/** The text of every page, by the path of its file. */
export type Pages = Map<string, string>;

/** A file that a pull request changes. */
export interface ChangedFile {
  filePath: string;
  status: 'added' | 'changed' | 'deleted';
}

/** Runs a git command in the main folder and returns its output. */
function readGitOutput(...gitArguments: string[]): string {
  // Without this option, git writes special characters in a path as codes.
  const allArguments = ['-c', 'core.quotePath=false', ...gitArguments];
  return execFileSync('git', allArguments, { cwd: MAIN_FOLDER, encoding: 'utf8', maxBuffer: MAX_OUTPUT_BYTES });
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

/** Returns the content of a file, which may be something else than text. */
export function readFile(filePath: string): Buffer {
  return readFileSync(join(MAIN_FOLDER, filePath));
}

/** Returns the text of a file, with the same line endings on every computer. */
function readTextFile(filePath: string): string {
  return readFile(filePath).toString().replaceAll('\r\n', '\n');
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

/** Returns the path and status in one line of 'git diff --name-status': a letter, a tab and a path. */
export function parseChangedFile(line: string): ChangedFile {
  const [statusLetter, filePath = ''] = line.split('\t');
  if (statusLetter === 'A') return { filePath, status: 'added' };
  if (statusLetter === 'D') return { filePath, status: 'deleted' };
  return { filePath, status: 'changed' };
}

/** Returns the files that the pull request changes. Only works on the commit in which GitHub merged it with main. */
export function listChangedFiles(): ChangedFile[] {
  return runGit('diff', '--name-status', '--no-renames', MAIN_COMMIT, 'HEAD').map(parseChangedFile);
}

/** Returns the content of a file on main. Only works on the commit in which GitHub merged a pull request with main. */
export function readFileOnMain(filePath: string): Buffer {
  return execFileSync('git', ['show', `${MAIN_COMMIT}:${filePath}`], { cwd: MAIN_FOLDER, maxBuffer: MAX_OUTPUT_BYTES });
}

/** Returns the diff between two folders that are in the same folder, also when git ignores them. */
export function compareFolders(parentPath: string, oldFolderName: string, newFolderName: string): string {
  const gitArguments = ['-c', 'core.quotePath=false', 'diff', '--no-index', '--no-prefix', '--no-renames', oldFolderName, newFolderName];
  const result = spawnSync('git', gitArguments, { cwd: parentPath, encoding: 'utf8', maxBuffer: MAX_OUTPUT_BYTES });
  // Git ends with 0 when the folders are the same, and with 1 when they differ.
  if (result.status !== 0 && result.status !== 1) throw new Error(`git diff failed: ${result.stderr}`);
  return result.stdout;
}
