# The platform of this repo: GitHub

The skills don't depend on a platform. Everything that is only true for GitHub is on this page. When the repo moves to another platform, the skills
stay the same, but this page and the pipeline need another version. The baseline has this page for more than one platform.

The code of an issue starts with `GH` because GitHub makes a link of `GH-43` by itself.

## Issues

- The templates are in `.github/ISSUE_TEMPLATE/`.
- GitHub only fills in a template on its website. When you make the issue with a command, take the text from the file, without the part between
  the lines with `---`.

## Pull requests

- The template is `.github/pull_request_template.md`. GitHub only fills it in on its website, so read the file when you use a command.
- GitHub links `GH-43` to the issue, but does not close it. `Closes #43` does, after the merge.

## Stacks

- Link the pull requests as a stack, with the numbers from the lowest to the highest:
  `gh api repos/RobinRietdijk/hexapod/stacks -F 'pull_requests[]=12' -F 'pull_requests[]=13'`.
  Add a later one on top with `gh api repos/RobinRietdijk/hexapod/stacks/<stack number>/add -F 'pull_requests[]=14'`.
- The owner can also merge several at once, from the highest one that is ready.
- After a merge, GitHub rebases the next one onto `main`. Get its new commits before continuing: `git fetch`, then
  `git reset --hard origin/<branch>`, with no work of your own left on it.
- When `main` moves ahead, use *Rebase stack* on the pull request, or rebase and push the branches yourself.

## Merge

The button for the right kind of merge is *Create a merge commit*.

## Checks

The pipeline runs the checks on every pull request, also those for large files. After every merge to `main`, it checks the specs again, and the
scripts when a file that they use has changed, because two pull requests can each pass and be wrong together. Repair a failure there in a
new pull request. When only a download failed, open the run and choose *Re-run jobs*: a later merge doesn't repeat it, and starting *Spec document* by
hand doesn't publish. To run a check on any other branch, start it [by hand](../../../cicd/README.md#start-a-job-by-hand).

## The spec document

GitHub builds the web page and the PDF:

- **On every pull request:** when the specs change, both files are attached to the run of the pipeline, under *Artifacts*. A failed build
  is a failed check.
- **After a merge to `main` that changes the specs or the build:** they replace the files on the release *Latest spec*, which the READMEs
  link to. Its tag `spec-latest` is not a version. GitHub moves it by itself, so never move it by hand.
