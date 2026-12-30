---
name: update-from-baseline
description: Brings later improvements of the baseline into this project without losing its own specs, names and choices. Use when the owner asks to update from the baseline, or asks what is new there.
---

# Update from the baseline

This project was made from the baseline, `RobinRietdijk/baseline`. `.baseline.json` says which version it has, and which names were
filled in. An update only brings in what changed in the baseline since that version, so everything that this project changed itself stays.

1. `git status` must be clean. Get a new copy of the baseline, outside the repo. It must be complete, so don't use `--depth`:

   ```bash
   baseline=$(mktemp -d) && git clone --quiet https://github.com/RobinRietdijk/baseline "$baseline" && echo "$baseline"
   ```

   Write out the path that it prints in every command below, in place of `<copy>`. `<commit>` is the one in `.baseline.json`. Then look at what
   changed since then. The second command shows new settings and new steps of the setup, which the update itself leaves out:

   ```bash
   git -C <copy> log --first-parent --format='%h %s%n   %b' <commit>..HEAD
   git -C <copy> diff <commit>..HEAD -- cicd/setup/ruleset.json .claude/skills/setup-project/
   ```

2. Tell the owner in simple words what is new, and what it changes for this project. Say it when something looks useless or harmful
   here. When there are no commits, the project already has everything. Continue when the owner agrees.
3. Make the issue and the branch with the `git` skill, such as `GH-43: Update from the baseline`. Then run this in the main folder of
   the project. It changes the files without a commit, and lists what needs attention:

   ```bash
   node <copy>/cicd/setup/update-project.ts
   ```

4. Solve the conflicts that it lists. The choices of this project win: its names, its specs, its logo and colours, the form in which its
   tests name the specs (also in the `specs` skill), and the parts that it removed. Take the improvement when both fit together, and ask the
   owner when they contradict each other. Of two versions of the same tool or package, keep the newest. For `cicd/pnpm-lock.yaml`,
   run `pnpm -C cicd install`.
5. Read the whole change with `git diff --cached`. Undo what doesn't belong here, such as a new file of a part that this project removed.
6. Run `pnpm -C cicd install`, `pnpm -C cicd test`, `pnpm -C cicd check-specs` and `pnpm -C cicd build-spec`. When a check became stricter, repair
   what it finds. A change to a spec still needs the owner, as the `docs` skill says.
7. Commit everything together with `.baseline.json`, and open the pull request. List what was left out or undone, and what the owner must
   do by hand, such as a new setting of the repo from the changes in the setup.
8. Delete the copy: `rm -rf <copy>`.
