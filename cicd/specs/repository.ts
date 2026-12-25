/** Reads files from the repo. Every path is relative to the main folder and has forward slashes. */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAIN_FOLDER = join(import.meta.dirname, '../..');

/** The text of every page, by the path of its file. */
export type Pages = Map<string, string>;

/** Runs a git command in the main folder and returns the lines of its output. */
function runGit(...gitArguments: string[]): string[] {
  const output = execFileSync('git', gitArguments, { cwd: MAIN_FOLDER, encoding: 'utf8' });
  return output.split('\n').filter(line => line !== '');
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
