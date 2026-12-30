/** Tests for pre-push, with real pushes between two small repos. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const folder = mkdtempSync(join(tmpdir(), 'test-'));
after(() => rmSync(folder, { recursive: true, force: true }));
const REPO = join(folder, 'repo');

/** Runs git in the repo, and returns whether it worked and what it printed. */
function git(...gitArguments: string[]): { works: boolean; output: string } {
  const { status, stderr } = spawnSync('git', gitArguments, { cwd: REPO, encoding: 'utf8' });
  return { works: status === 0, output: stderr };
}

/** Makes a commit without changes, so that there is something to push. */
function commit(): void {
  git('-c', 'user.name=Test', '-c', 'user.email=test@localhost', '-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '--message=Test');
}

// Every version of git starts a hook in this folder, so these tests also work with a git that is too old for turn-on.sh.
spawnSync('git', ['init', '--bare', join(folder, 'remote.git')]);
spawnSync('git', ['init', '--initial-branch=main', REPO]);
git('remote', 'add', 'origin', join(folder, 'remote.git'));
commit();
git('push', 'origin', 'main');
commit();
git('branch', 'feature/a');
git('tag', 'v1.0.0');
const HOOK = join(REPO, '.git/hooks/pre-push');
copyFileSync(join(import.meta.dirname, 'pre-push'), HOOK);
chmodSync(HOOK, 0o755);

const STOPPED = [
  ['origin', 'main'],
  ['origin', 'HEAD'],
  ['--force', 'origin', 'main'],
  ['origin', 'feature/a:main'],
  ['origin', 'feature/a', 'main'],
  ['origin', '--delete', 'main'],
  ['--all', 'origin'],
  ['--mirror', 'origin'],
];
for (const words of STOPPED) {
  test(`this push to main is stopped: git push ${words.join(' ')}`, () => {
    assert.match(git('push', '--dry-run', ...words).output, /This pushes to main/);
  });
}

const ALLOWED = [
  ['origin', 'feature/a'],
  ['origin', 'main:feature/b'],
  ['origin', 'feature/a:feature/main'],
  ['origin', '--tags'],
];
for (const words of ALLOWED) {
  test(`this push is allowed: git push ${words.join(' ')}`, () => {
    assert.equal(git('push', '--dry-run', ...words).works, true);
  });
}

test('the first push of main to an empty remote is allowed', () => {
  const emptyRemote = join(folder, 'empty.git');
  spawnSync('git', ['init', '--bare', emptyRemote]);
  assert.equal(git('push', '--dry-run', emptyRemote, 'main').works, true);
});
