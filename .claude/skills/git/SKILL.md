---
name: git
description: How this repo uses branches, commits, pull requests, merges and version tags. Use before creating a branch, committing, pushing, opening or updating a pull request, merging, or tagging a version.
---

# Git in this repo

The owner reviews pull requests in VS Code, so keep each one small enough to read in one sitting.

## Names

Everything carries the code `GH-<issue number>`, such as `GH-43` for issue #43.

- **Issue title:** `GH-43: <title>`. The number is only known after the issue is created, so add the code right after that.
- **Branch:** `feature/GH-43-short-name`, or `bugfix/GH-43-short-name` when it repairs something that is wrong.
  Git refuses spaces and colons in branch names.
- **Commit:** `GH-43: <message>`. The message says what the commit does, in a few words.
- **Pull request title:** the same form as a commit.

Never name the owner or anyone else in files, commits, issues or pull requests. Write "the owner" where it matters.

No issue for the work yet? Create one first. A trivial change (see Merge) needs none: leave the code out, as in `<message>` and
`feature/short-name`.

## Branch and commit

- Start from the latest `main`. Never commit to `main` directly.
- One logical change per commit, because every commit stays in the history.
- In the commit body, say why, with the measurement or test behind the change when there is one.
- Commit a generator script together with the files it generates, so the two never disagree.

## Pull request

- Before opening or updating it, use the docs skill to bring the documents up to date.
- Start the description with the goal: what must be true after the merge, and which limits apply. The reviewer checks the change
  against it, and knows only the pull request, the issue and the files of the repo. So leave nothing out that is only known from a conversation.
- Say what is not done yet or was solved in another way than the issue asks, and why.
- GitHub links `GH-43` to the issue, but does not close it. Write `Closes #43` when the issue is finished, `Part of #43` when it is not.
- Keep the issue in step with the pull request. Each time you open the pull request or push to it, edit the issue's
  description: link the pull request, tick the to-dos that are done, and add new findings, decisions or remaining work.
- End the description with `Roadmap: updated` or `Roadmap: no change`, so the owner sees it was checked.
- Say what changed, why, and what you ran, with the output. For CAD, include the lines of `check.txt` that changed.
- Say which parts must be reprinted or boards reordered, and what was not tested on the real robot.

## Reviews by Claude

The label `review` lets Claude review a pull request with fresh eyes: it knows the repo, but not the conversation behind the
change. How that works is in [`cicd/README.md`](../../../cicd/README.md). The review is advice.

- The owner decides when a review runs, because it uses the limits of their subscription. Add the label only when the owner asks for
  it. Suggest a review when a change is large or risky.
- Read the review before asking the owner to merge. Check every point yourself before changing anything, because the reviewer can be
  wrong. A reviewer always finds something, and fixing everything makes the code more complicated than needed.
- When it says that the goal is not reached, change the code. Change the goal only after the owner agrees.
- **Must fix:** fix the points that are right. A point about the text of a spec goes to the owner, with a proposed fix.
- **Optional:** follow a point only when it makes things simpler, or when the owner wants it.
- Answer in one comment on the pull request: what is fixed, and for every point that is not, one line with the reason. The owner can
  then decide otherwise.
- Don't ask for a new review after the fixes. The owner adds the label again when they want one.

## Merge

- The owner merges. Claude may merge its own pull request only when it is trivial.
- **Trivial** means it only fixes spelling, wording, formatting or broken links in documentation, and changes no number,
  part name, instruction or decision. Code, generated files, BOMs, ordering notes and skills are never trivial.
  When in doubt, it is not trivial.
- Use "Create a merge commit". Never squash or rebase, so every small commit is kept as it was made and each pull request
  shows up as one group in the history.
- Before merging, bring the branch up to date with `main` and resolve every review conversation.
- If the ruleset blocks a merge or push, stop and tell the owner what blocks it. Never work around it.
- Delete the branch after the merge.

## Version tags

- Tag only a version that is really printed, ordered or run on the robot. Most merges get no tag.
- Suggest the tag to the owner. After they agree, tag the commit on `main`, not the one on the branch.
- Each part has its own version, `<part>-v<major>.<minor>.<patch>`, such as `leg-v26.1.0` or `leg-board-v2.0.0`.
  - **major:** no longer fits or works with the parts already made.
  - **minor:** new or changed function that still fits the parts already made.
  - **patch:** small correction.
- Use an annotated tag that says what was made from it, and add the version to `documents/project/history.md`.
- `spec-latest` is not a version. GitHub moves it to the newest `main` after every merge. Never move it by hand.

## Never without the owner's explicit OK

- Force-push, or rewrite history that is already on `main`.
- Delete unmerged work, or move or delete a tag.

## Pitfalls

- STL, 3MF, STEP, BLEND, ZIP, PNG and JPG files are in Git LFS. If one contains only a few lines of text starting with
  `version https://git-lfs`, run `git lfs install` and `git lfs pull`.
- Before committing such files, check with `git lfs status` that they are staged as LFS.
