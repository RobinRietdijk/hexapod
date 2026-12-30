/** Reads files from the repo. Every path is relative to the main folder and has forward slashes. */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAIN_FOLDER = join(import.meta.dirname, '../..');

/** The text of every page, by the path of its file. */
export type Pages = Map<string, string>;

/** Returns the paths that 'git ls-files -z' gives. Without -z, git changes the letters with accents in them. */
function runGitListFiles(...gitArguments: string[]): string[] {
  const output = execFileSync('git', ['ls-files', '-z', ...gitArguments], { cwd: MAIN_FOLDER, encoding: 'utf8' });
  return output.split('\0').filter(filePath => filePath !== '');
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
  const filePaths = runGitListFiles('--cached', '--others', '--exclude-standard', '--', ...patterns);
  return [...new Set(filePaths)].filter(fileExists);
}

/**
 * Returns the text of every file that contains one of the search texts, except files in the excluded places: folders, or
 * patterns such as '*.md'. It skips files that are not text, and new files that git ignores. Stops with an error when git can't search.
 */
export function readFilesWith(searchTexts: string[], excludedPlaces: string[]): Pages {
  if (searchTexts.length === 0) return new Map();
  const patterns = searchTexts.flatMap(searchText => ['-e', searchText]);
  const excludedPaths = excludedPlaces.map(place => `:(exclude)${place}`);
  const gitArguments = ['grep', '-z', '-I', '--files-with-matches', '--untracked', '--fixed-strings', ...patterns, '--', '.', ...excludedPaths];
  const { status, stdout, stderr } = spawnSync('git', gitArguments, { cwd: MAIN_FOLDER, encoding: 'utf8', maxBuffer: Infinity });
  // Git gives 1 when it finds nothing, and a higher number after an error.
  if (status !== 0 && status !== 1) throw new Error(`git grep failed: ${stderr}`);
  const filePaths = stdout.split('\0').filter(filePath => filePath !== '');
  return new Map(filePaths.map(filePath => [filePath, readTextFile(filePath)]));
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
