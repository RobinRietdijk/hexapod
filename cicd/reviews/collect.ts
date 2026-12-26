/**
 * Collects what the reviewer gets, in out/review/: its instructions, the goal of the pull request, the diff, and all files of the
 * repo.
 *
 * Must run on the commit in which GitHub merged the pull request with main. The commit before it is then main.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { collectGoalPages } from './goal.ts';

const MAIN_FOLDER = join(import.meta.dirname, '../..');
const OUTPUT_FOLDER = join(MAIN_FOLDER, 'out/review');

/** The folder in which the reviewer works. It can't read anything outside it. */
const REVIEWER_FOLDER = join(OUTPUT_FOLDER, 'files');

rmSync(OUTPUT_FOLDER, { recursive: true, force: true });
mkdirSync(REVIEWER_FOLDER, { recursive: true });

// Copies the files of the commit, without the .git folder.
execFileSync('git', ['checkout-index', '--all', `--prefix=${join(REVIEWER_FOLDER, 'repo')}/`], { cwd: MAIN_FOLDER });
execFileSync('git', ['diff', `--output=${join(REVIEWER_FOLDER, 'changes.diff')}`, 'HEAD^1', 'HEAD'], { cwd: MAIN_FOLDER });
// Without GitHub, there is no pull request to read.
const goalPages = process.env.GITHUB_EVENT_PATH ? collectGoalPages(process.env.GITHUB_EVENT_PATH) : new Map<string, string>();
for (const [fileName, pageText] of goalPages) writeFileSync(join(REVIEWER_FOLDER, fileName), pageText);
copyFileSync(join(import.meta.dirname, 'prompt.md'), join(OUTPUT_FOLDER, 'prompt.md'));
