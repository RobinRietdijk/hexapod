# The hook that protects main

Every change goes to `main` through a pull request. The ruleset of the repo enforces that, but GitHub refuses a ruleset for a private repo on a free
account. This hook also works without a ruleset.

Git starts `pre-push` before every push, and tells it which branches will change. So it doesn't matter how the push was written, or whether it is in
a script. Only the first push of `main` to an empty repo is allowed.

A hook of Claude Code that reads the text of a command was tried first, and rejected. The shell can write a push in too many ways: it missed common forms,
such as a push with a comment or a redirect, and every push inside a script.

Git doesn't take over hooks from a repo by itself. When a session starts in the folder of the repo, Claude Code runs `turn-on.sh`, as
[`.claude/settings.json`](../../.claude/settings.json) says. It adds the hook to the settings of this clone. From then on, it also stops a push by a person in the
same clone. The other hooks, such as those of Git LFS, keep working.

A session can also start in another folder, such as the one above the repo in some cloud sessions. Claude Code then doesn't seem to use the settings of
the repo, and gives no warning. So the [`git` skill](../../.claude/skills/git/SKILL.md) also runs the script before the first push.

**It needs Git 2.54 or newer.** An older version ignores the hook, and then `turn-on.sh` tells Claude to warn the owner. To see whether it works, run
`git hook list pre-push`: the list must have `protect-main`.

## What it doesn't stop

It is a safety net against mistakes, not a lock. The ruleset is the only real lock. The hook doesn't stop:

- a push with Git 2.53 or older, which cloud sessions can have
- a push with `--no-verify`
- a push from a clone in which nothing ran `turn-on.sh` yet: Claude Code was never there, doesn't trust the folder, or started in another folder and
  did not follow the skill
- a push from an older branch that doesn't have the hook yet
- a change of `main` without `git push`, such as through the API or the website of the host, or a merge of a pull request

To turn it off in a clone, remove the section from its settings: `git config --remove-section hook.protect-main`. Claude Code adds it again in the next session.
