---
name: git
description: How this repo uses branches, commits, pull requests, merges and version tags. Use before creating a branch, committing, pushing, opening or updating a pull request, merging, or tagging a version.
---

# Git in this repo

The owner reviews pull requests in VS Code, so keep each one small enough to read in one sitting.

## Names

Everything carries a part code and a GitHub issue number, such as `CAD-43` for issue #43.

| Code | Part |
|---|---|
| `CAD` | printed parts: `cad/`, `stl/` |
| `PCB` | boards: `pcb/` |
| `SIM` | simulator: `sim/` |
| `CTRL` | controller: `controller/` |
| `DOCS` | documentation only |
| `REPO` | the repo itself: skills, checks, structure |

- **Branch:** `feature/CAD-43-short-name`, or `bugfix/CAD-43-short-name` when it repairs something that is wrong.
  Git refuses spaces and colons in branch names.
- **Commit:** `CAD-43: <message>`, such as `CAD-43: Counterbore the horn screw holes`.
- **Pull request title:** the same form as a commit.

Never name the owner or anyone else in files, commits, issues or pull requests. Write "the owner" where it matters.

No issue for the work yet? Create one first. A trivial change (see Merge) needs none: use `DOCS: <message>` and
`feature/DOCS-short-name`.

## Branch and commit

- Start from the latest `main`. Never commit to `main` directly.
- One logical change per commit, because every commit stays in the history.
- In the commit body, say why, with the measurement or test print behind the change when there is one.
- Commit a generator script together with the files it generates, so the two never disagree.

## Finish: update the docs

Before opening the pull request, and again when it changes:

- Correct everything the change made untrue in the part's README and the pages beside it, in the same pull request. They
  only say what exists now: no plans, open questions, history or failed ideas.
- Give a new part a README next to its files, and link it from the main README.
- Put what went wrong, or what to look out for, in `documents/project/lessons.md`.
- If the change doesn't do what `documents/spec/` says, stop. The spec changes first, with the owner's approval.
- When the change meets a spec, or changes one, update its status, revision and history as `documents/spec/README.md` says.
- Update `documents/project/roadmap.md` when the change finishes something in it, starts the next item, or changes a decision or the parts
  we have. Keep it to one page.
- Put details, progress and plans that end in the issue, not in a new document.

## Pull request

- GitHub does not link `CAD-43` to the issue. Write `Closes #43` when the issue is finished, `Part of #43` when it is not.
- Keep the issue in step with the pull request. Each time you open the pull request or push to it, edit the issue's
  description: link the pull request, tick the to-dos that are done, and add new findings, decisions or remaining work.
- End the description with `Roadmap: updated` or `Roadmap: no change`, so the owner sees it was checked.
- Say what changed, why, and what you ran, with the output. For CAD, include the lines of `check.txt` that changed.
- Say which parts must be reprinted or boards reordered, and what was not tested on the real robot.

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
  - **patch:** small correction, such as a tolerance.
- Use an annotated tag that says what was made from it, and add the version to `documents/project/history.md`.

## Never without the owner's explicit OK

- Force-push, or rewrite history that is already on `main`.
- Delete unmerged work, or move or delete a tag.

## Pitfalls

- STL, 3MF, STEP, BLEND, ZIP, PNG and JPG files are in Git LFS. If one contains only a few lines of text starting with
  `version https://git-lfs`, run `git lfs install` and `git lfs pull`.
- Before committing such files, check with `git lfs status` that they are staged as LFS.
