---
name: git
description: How this repo uses issues, branches, commits, pull requests, merges and version tags. Use before creating or editing an issue, creating a branch, committing, pushing, opening or updating a pull request, merging, or tagging a version.
---

# Git in this repo

The owner reviews every pull request, so keep each one small enough to read in one sitting. Split larger work into several pull requests.

This skill is the same on every platform. The commands, folders and buttons of the website that this repo is on are in [`platform.md`](platform.md). Read it
too.

## Names

Everything carries the code `GH-<issue number>`, such as `GH-43` for issue #43.

- **Issue title:** `GH-43: <title>`. The number is only known after the issue is created, so add the code right after that.
- **Branch:** `feature/GH-43-short-name`, or `bugfix/GH-43-short-name` for a defect.
  Git refuses spaces and colons in branch names.
- **Commit:** `GH-43: <message>`. The message says what the commit does, in a few words.
- **Pull request title:** the same form as a commit.

Never name the owner or anyone else in files, commits, issues or pull requests. Write "the owner" where it matters. Only the copyright line of a license
needs a name.

No issue for the work yet? Create one first. A tiny fix that explains itself needs none, also in code: leave the code out, as in `<message>` and
`bugfix/short-name`. The owner decides what is tiny. Without their word, Claude only leaves out the issue for a trivial change (see Merge).
The pull requests of Renovate have no issue either.

This is an agreement: nothing checks or blocks a name. So look at the names yourself before pushing.

## Branch and commit

- Start from the latest `main`, also when other pull requests are open. Only a branch in a [stack](#stacks) starts from another one.
- Never commit or push to `main` directly: every change goes through a pull request. [A hook](../../../cicd/hooks/README.md) stops a push there. Never go
  around it, such as with `--no-verify`.
- Before the first push in a conversation, run `sh cicd/hooks/turn-on.sh` in the folder of the repo. That turns on the hook, and does no harm when it is
  already on. It prints nothing when the hook works, and otherwise says what to do. It doesn't always happen by itself.
- One logical change per commit, because every commit stays in the history.
- When a generated file belongs in the repo, commit it together with the source or script that makes it, so the two never disagree.
- In the commit body, say why, with the measurement or test behind the change when there is one.

## Issue

There are four types. Each has a template, in the folder on [the page of the platform](platform.md#issues):

| Type | When | Template |
|---|---|---|
| Defect | something in the product is wrong or doesn't meet a spec | `defect.md` |
| Change | the product must do something new, or do something in another way | `change.md` |
| Task | work that doesn't change what the product does, such as research or maintenance | `task.md` |
| Epic | a large goal that needs more than one issue | `epic.md` |

- An epic has no branch or pull request of its own. Its work is in the issues that it lists. Each of those starts with `Part of #<number of the epic>`.
  Tick an issue in the epic when it is closed, and close the epic when its goal is reached.
- When you make an issue with a command, [the page of the platform](platform.md#issues) says how to use the template.
- The issue of the setup of a project is a task with its own list.

## Pull request

- Each pull request stands on its own, with `main` as its base, so the owner can merge them in any order. The only exception is a
  [stack](#stacks).
- Before opening or updating it, use the docs skill to bring the documents up to date.
- Use the headings of [the template](platform.md) for the description. Each heading says what belongs there. Leave out a heading that has nothing to
  say, and the comments.
- The reviewer checks the change against the goal, and knows only the pull request, the issue and the files of the repo. So leave
  nothing out that is only known from a conversation.
- Write `Closes #43` in the description when the issue is finished, `Part of #43` when it is not.
- Keep the issue in step with the pull request. Each time you open the pull request or push to it, edit the issue's
  description: link the pull request, tick the to-dos that are done, and add new findings, decisions or remaining work.
- End the description with `Roadmap: updated` or `Roadmap: no change`, so the owner sees it was checked.
- Reviews by Claude: the `claude-reviews` skill says when to ask for one and how to handle it.

For a change to a printed part or a board:

- Under "What was tested", include the lines of `check.txt` that changed, and say what was not tested on the real robot.
- Under "After the merge", say which parts must be printed again or boards ordered again.

## Stacks

A stack is a series of pull requests that are shown and merged in order. Each one is a complete step that the owner can review on its own.

Use a stack only when a pull request can't work without another one that isn't merged yet, such as when it changes a file that only exists there. A
stack fixes the order of merging, and a change in a low one means updating all above it. So these are no reason for a stack:

- **Both change the same files.** Start both from `main`. After one is merged, merge `main` into the other and solve the conflict there.
- **The work is large, or belongs to one issue.** Split it into parts that each start from `main`. Stack only the parts that need each other.
- **Another stack is already open.** Add a pull request to it only when it needs one in that stack.

In a stack:

- Start each branch from the one below it, and give each pull request the branch below it as its base. Only the lowest one has `main`.
- Make them a stack as [the page of the platform](platform.md#stacks) says.
- Start each description with its place, such as `Part 2 of 3`, and tell the owner the order to review in.
- Fix a point in the pull request it belongs to, not in one above it. Then rebase every branch above it, and push them with
  `git push --force-with-lease`. A stack can only be merged when every branch starts from the end of the one below it.
- The owner merges from the lowest up. [The page of the platform](platform.md#stacks) says what to do with the rest after a merge, and when `main` moves
  ahead.

## Large files

Git LFS keeps large and binary files out of the normal history. The types are in `.gitattributes`, so `git add` does it by itself.

- Git LFS must be installed: `git lfs version`. Run `git lfs install --local` once in every clone, before adding a file.
- Before adding a new type of binary file, or a file of more than 5 MB, add its type to `.gitattributes`, and commit that with it. Write both small
  letters and capitals in the pattern, as the lines there do, or `SCAN.RAW` stays out of Git LFS when only `*.raw` is there.
- Text that people compare, such as code, SVG and CSV, stays in Git.
- Before committing, `git lfs status` shows which files go to LFS. `git lfs fsck --pointers` finds files that should have gone there. A
  check of the repo looks at both the types and the size.
- A file with only a few lines that start with `version https://git-lfs` isn't damaged, but not downloaded yet: run `git lfs pull`.
- A file that is already in the history without LFS stays there. Moving it rewrites the history, so ask the owner first.

## Secrets

A secret is everything that gives access, such as a password, a key, a token or a certificate with its private key.

- Never put a secret in a file that Git keeps, a commit, an issue, a pull request or the output of a check. Also not for a moment: the history keeps it.
- Keep it outside the repo, or in a file that Git ignores, such as `.env`. The pipeline gets it from the settings of the website. When people need to know
  which ones there are, commit a `.env.example` with only the names.
- Before committing, look at `git diff --cached` for secrets. Add a new kind of file with secrets to `.gitignore` before making the file.
- **When one was committed or posted:** tell the owner right away, and don't repeat the secret. It must be replaced where it was made, also when the
  commit is only on a branch or was removed again. If it wasn't pushed yet, take it out of the commit before pushing.

## Merge

- The owner merges. Claude may merge its own pull request only when it is trivial.
- **Trivial** means it only fixes spelling, wording, formatting or broken links in documentation, and changes no number,
  name, instruction or decision. A spec, code, a generated file, a parts list, an ordering note or a skill is never trivial.
  When in doubt, it is not trivial.
- Use a merge commit. Never merge with squash or rebase, so every small commit is kept as it was made and each pull request
  shows up as one group in the history.
- Before merging, bring the branch up to date with `main` (a stack with a rebase, see Stacks) and resolve every review conversation.
- If a rule of the repo blocks a merge or push, stop and tell the owner what blocks it. Never work around it.
- Delete the branch after the merge, unless that already happened.
- Also delete the branch of a pull request that is closed without a merge, because nothing else does. Keep it when the owner wants to continue with
  it, when another open pull request starts from it, or when it has commits that the pull request doesn't show. The closed pull request keeps
  its commits, so the branch can come back.
- When Claude isn't allowed to delete a branch, give the owner its name and the link to the list of branches.

## Version tags

- Tag only a version that is really printed, ordered or run on the robot. Most merges get no tag.
- Suggest the tag to the owner. After they agree, tag the commit on `main`, not the one on the branch.
- The version is `v<major>.<minor>.<patch>`, such as `v1.2.0`.
  - **major:** no longer works with what was made from the version before.
  - **minor:** new or changed function that still works with it.
  - **patch:** small correction.
- Each part of the robot has its own version, `<part>-v<major>.<minor>.<patch>`, such as `leg-v26.1.0` or `leg-board-v2.0.0`. A new major version no
  longer fits the parts that were already made.
- Use an annotated tag that says what was made from it, and add the version to `documents/project/history.md`.

## Never without the owner's explicit OK

- Force-push, except to rebase the branches of your own open stack. Never rewrite history that is already on `main`.
- Delete unmerged work, except the branch of a closed pull request, as described under Merge.
- Move or delete a tag.
