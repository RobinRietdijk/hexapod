# Checks

Scripts that GitHub runs to check pull requests. The workflows that start them are in [.github/workflows](../.github/workflows),
because GitHub only looks there.

- `specs/`: checks the structure of the pages in [documents/spec](../documents/spec/README.adoc), and whether every active spec has a test or a
  [written check](../documents/project/checks.md). How tests name specs differs per project, and is in `test-marks.ts`. The files that end in `.test.ts`
  test the script itself.
- `spec-document/`: builds the web page and the PDF with all specs.
- `hooks/`: the [hook that stops a push to `main`](hooks/README.md). Git starts it on your own computer.
- `reviews/`: the instructions for the [reviews by Claude](reviews/README.md), which are optional.

The pipeline also checks the format of the [Rust code](../crates/README.md), looks for mistakes in it and runs its tests. These checks run when the Rust
code changes, and need no script in this folder.

## Start a job by hand

On GitHub, open *Actions*, *Pipeline*, *Run workflow*. Choose the branch under *Use workflow from* and the job from the list. It runs
once, on the newest version of that branch. GitHub refuses a branch that is older than this list: bring it up to date with `main` first.
*All checks* runs all checks of *Validate* except the review.

A run by hand shows up under *Validate* on the pull request of that branch, next to the checks that started by themselves. It has the
job *Started by hand* instead of *Result*. So it never counts for the required check `Validate / Result`, and can't block a merge or
hide a check that failed. To repeat a check that counts, open its run and choose *Re-run jobs*.

All checks are steps of one job, so a run by hand skips the other steps. The rule of a check says where it may run by hand:

| Rule | Where | Used by |
| --- | --- | --- |
| `manual` | `main` and every other branch | all checks |
| `manual_on_branch` | every branch except `main` | the review by Claude |
| `manual_on_main` | only `main` | the message that `main` can't be reviewed |

GitHub shows the same list for every branch. A choice that may not run on that branch fails, and says why.

To add a check to the list, put its name under `options` in [`pipeline.yml`](../.github/workflows/pipeline.yml), and add one of these rules
with that name to its step in [`pipeline-validate.yml`](../.github/workflows/pipeline-validate.yml). Labels never start a job.

## Minutes of GitHub

A public repo uses GitHub Actions for free. A private one has a limited amount each month, and GitHub
[rounds every job up to a whole minute](https://docs.github.com/en/billing/reference/actions-runner-pricing). So the pipeline saves where it can:

- All checks are steps of one job, on the cheapest machine, `ubuntu-slim`. A failed step doesn't stop the other checks.
  This machine is the exception to the rule that every version is pinned: GitHub offers it without a version, and decides when it gets a newer Ubuntu.
- The scripts and the Rust code are only checked, and the spec document is only built, when a file that they use has changed. This also counts after a
  merge to `main`.
- A new push to a pull request stops the checks of the version before it.

Keep small checks in that job. Only give a check a job of its own when it takes minutes, or needs more than `ubuntu-slim` has.

## Update the versions

[Renovate](https://docs.renovatebot.com) looks for new versions of the packages, also those of Python, the actions, Node.js, pnpm, Rust, the computer
for the reviews and Claude Code on it. It opens the pull requests, and the owner merges them. The settings are in [`renovate.json5`](../renovate.json5).

| Kind of update | When |
| --- | --- |
| The fix of a known leak in a package that the project uses itself | right away, in a pull request of its own |
| Small updates | on the first day of the month, together in one pull request, and only versions that are at least a week old |
| Packages that other packages use | on the same day, in a second pull request. Renovate can't combine the two. The versions in it are at least a day old, which is the rule of pnpm |
| A new main version, which can break something | only after the owner ticks its box in the issue *Updates of versions* |

That issue lists everything that waits, and a box in it starts an update without waiting. Without new versions there are no pull requests.
Its pull requests have no issue or code. Their branches start with `feature/renovate-`, and Renovate manages every branch with that name.

Merge a pull request when its checks pass and the notes in its description show nothing that breaks. The checks don't try the
workflow of the reviews: when a pull request changes `claude-review.yml`, start a review on it before merging.

**Set up.** Nothing happens until the owner does this:

1. Install the [Renovate app](https://github.com/apps/renovate) for this repo only. It is free, and the company Mend runs it. It can read and
   change the repo. The rules for `main` also apply to it, but GitHub doesn't have those for a private repo on a free account.
2. Turn on *Dependabot alerts* in the settings of the repo, under *Advanced Security*. GitHub then finds the leaks, and Renovate fixes them. Leave
   *Dependabot security updates* off, because it opens the same pull requests.

Two kinds of leaks don't get a pull request right away:

- **A package that only another package uses:** GitHub shows a warning on the page *Security* of the repo. Tick the box of the lock file
  (*lock file maintenance*) in the issue to get the newest versions of those packages.
- **Node.js and the actions:** nothing warns about them. Their fix comes with the small updates of the month. When you hear about a leak in one of
  them, tick the box of its update in the issue.

Renovate can't update the texts and the model below. Look at them when a new version arrives:

| What | Where |
| --- | --- |
| Texts that name the version of Node.js | `git grep -n -e "Node.js [0-9]" -e "or higher"` finds them, and `engines` in [`package.json`](package.json) |
| The model for the reviews | `CLAUDE_MODEL` in `claude-review.yml` |

## Run the scripts yourself

The scripts are in TypeScript, and every command first checks the types. They need Node.js 26 and pnpm. All
commands and packages are in this folder, apart from those of the project itself. Run them from the main folder:

```bash
pnpm -C cicd install
pnpm -C cicd test
pnpm -C cicd check-specs
```

`pnpm -C cicd test` also tests the build of the spec document, in `cicd/spec-document/`.
