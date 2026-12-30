/** Tests for turn-on.sh. The answer of 'git hook list' is made up, so that they work with every version of git. */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { after, test } from 'node:test';

const folder = mkdtempSync(join(tmpdir(), 'test-'));
after(() => rmSync(folder, { recursive: true, force: true }));
const REPO = join(folder, 'repo');
const SCRIPT = join(REPO, 'cicd/hooks/turn-on.sh');

execFileSync('git', ['init', REPO], { stdio: 'ignore' });
mkdirSync(join(REPO, 'cicd/hooks'), { recursive: true });
copyFileSync(join(import.meta.dirname, 'turn-on.sh'), SCRIPT);

/** Runs the script with a git that answers 'git hook' with the given command of the shell, and returns what the script prints. */
function turnOn(answer: string): string {
  const realGit = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
  const programs = mkdtempSync(join(folder, 'programs-'));
  writeFileSync(join(programs, 'git'), `#!/bin/sh\nif [ "$1" = hook ]; then ${answer}; else exec "${realGit}" "$@"; fi\n`, { mode: 0o755 });
  return execFileSync('sh', [SCRIPT], { encoding: 'utf8', env: { ...process.env, PATH: `${programs}${delimiter}${process.env['PATH']}` } });
}

test('nothing is printed when git knows the hook', () => {
  assert.equal(turnOn('echo protect-main'), '');
});

test('there is a warning when git is too old for the hook', () => {
  assert.match(turnOn('exit 129'), /Nothing stops a push to main/);
});

/** Runs the command of the hook that the script put in the settings, and returns whether it worked. */
function runHookCommand(): boolean {
  turnOn('echo protect-main');
  const command = execFileSync('git', ['config', 'hook.protect-main.command'], { cwd: REPO, encoding: 'utf8' });
  try {
    execFileSync('sh', ['-c', command], { cwd: REPO, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

test('the hook is set for the event pre-push', () => {
  turnOn('echo protect-main');
  assert.equal(execFileSync('git', ['config', 'hook.protect-main.event'], { cwd: REPO, encoding: 'utf8' }).trim(), 'pre-push');
});

test('a push is stopped when the hook says so', () => {
  writeFileSync(join(REPO, 'cicd/hooks/pre-push'), 'exit 1\n');
  assert.equal(runHookCommand(), false);
});

test('a push from a branch without the hook still works', () => {
  rmSync(join(REPO, 'cicd/hooks/pre-push'), { force: true });
  assert.equal(runHookCommand(), true);
});

const knowsHooksInSettings = spawnSync('git', ['-c', 'hook.a.event=pre-push', '-c', 'hook.a.command=true', 'hook', 'list', 'pre-push']).status === 0;

test('git really stops a push to main after the script ran', { skip: !knowsHooksInSettings && 'needs Git 2.54' }, () => {
  const remote = join(folder, 'remote.git');
  const git = (...words: string[]) => spawnSync('git', words, { cwd: REPO, encoding: 'utf8' });
  execFileSync('git', ['init', '--bare', remote], { stdio: 'ignore' });
  git('-c', 'user.name=Test', '-c', 'user.email=test@localhost', '-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '--message=Test');
  git('push', remote, 'HEAD:main');
  copyFileSync(join(import.meta.dirname, 'pre-push'), join(REPO, 'cicd/hooks/pre-push'));
  execFileSync('sh', [SCRIPT]);
  assert.match(git('push', remote, '--delete', 'main').stderr, /This pushes to main/);
});
