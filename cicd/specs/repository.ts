/** Reads the pages with specs from the repo. Every path is relative to the main folder and has forward slashes. */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAIN_FOLDER = join(import.meta.dirname, '../..');

/** The text of pages, by their path. */
export type Pages = Map<string, string>;

/** A mistake on a page. */
export interface Problem {
  path: string;
  message: string;
}

/** Runs a git command in the main folder and returns its output. */
function git(...options: string[]): string {
  return execFileSync('git', options, { cwd: MAIN_FOLDER, encoding: 'utf8' });
}

/** Returns the text without its code blocks, and with the same line endings on every computer. */
export function withoutCode(text: string): string {
  return text.replaceAll('\r\n', '\n').replace(/^----$.*?^----$/gms, '');
}

/** Returns the lines of a text that are not empty. */
function lines(text: string): string[] {
  return text.split('\n').filter(Boolean);
}

/** Returns whether a file or folder exists. */
export function exists(path: string): boolean {
  return existsSync(join(MAIN_FOLDER, path));
}

/** Returns the content of a file. */
export function readContent(path: string): string {
  return readFileSync(join(MAIN_FOLDER, path), 'utf8').replaceAll('\r\n', '\n');
}

/** Returns the files in git that match the patterns, and the new files that git does not ignore. */
export function listFiles(...patterns: string[]): string[] {
  const names = lines(git('ls-files', '-co', '--exclude-standard', '--', ...patterns));
  return [...new Set(names)].filter(name => exists(name) && statSync(join(MAIN_FOLDER, name)).isFile());
}

/** Returns the pages with specs, without their code blocks. */
export function readSpecPages(folder: string): Pages {
  return new Map(listFiles(`${folder}/*.adoc`).map(path => [path, withoutCode(readContent(path))]));
}

/** Returns the pages with specs as they were on main when the current branch was last updated with it. */
export function readSpecPagesOnMain(folder: string): Pages {
  const start = git('merge-base', 'HEAD', 'origin/main').trim();
  const names = lines(git('ls-tree', '-r', '--name-only', start, `${folder}/`)).filter(name => name.endsWith('.adoc'));
  return new Map(names.map(name => [name, withoutCode(git('show', `${start}:${name}`))]));
}
