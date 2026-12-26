# Checks for the pipeline

Scripts that GitHub runs to check pull requests. The workflows that start them are in [.github/workflows](../.github/workflows),
because GitHub only looks there.

- `specs/`: checks the structure of the pages in [documents/spec](../documents/spec/README.adoc). The files that end in `.test.ts`
  test the script itself.
- `reviews/`: collects what Claude may see when it reviews a pull request.
- `repository.ts`: reads files and changes from Git, for the other scripts.

The scripts are in TypeScript, and every command first checks the types. They need Node.js 26 and pnpm. Run
them from the main folder:

```bash
pnpm install
pnpm test
pnpm check-specs
```

## Reviews by Claude

Claude reviews a pull request like a developer in the team who knows the project and the issue, but was not there when the change was
made. It looks for flaws in the implementation and in the direction of the solution, and checks whether the goal is reached and the
specs are followed. The review is a comment on the pull request. It is advice, and never blocks a merge.

- **Start:** add the label `review` to a pull request. GitHub takes the label off when the review starts, and adding it again gives a
  new review. After a push, wait until the checks have started, or GitHub can miss the label. A review never starts by itself,
  because it uses the limits of the Claude subscription.
- **Visible:** all files of the repo, the diff, the title and description of the pull request, and the issues it belongs to. An issue
  belongs to it when the title starts with its code, such as `GH-43`, or the description says `Closes #43` or `Part of #43`.
- **Fresh eyes:** the reviewer doesn't get the conversation in which the change was made, commit messages, comments or other reviews.
  So it judges the result, not the reasoning of the author.
- **Instructions:** the text that the reviewer gets is in `reviews/prompt.md`.
- **Token:** the secret `CLAUDE_CODE_OAUTH_TOKEN` is valid for one year. To replace it, run `claude setup-token` and save the new token
  in the settings of the repo, under *Secrets and variables*, *Actions*.
