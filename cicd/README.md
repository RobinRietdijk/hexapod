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

Claude reviews a pull request like a reviewer from outside: is the change correct and free of bugs? It doesn't know the choices behind
the project. The review is a comment on the pull request. It is advice, and never blocks a merge.

- **Start:** the review runs when a pull request is opened or is no longer a draft. To run it again, add the label `review`. GitHub
  takes the label off again. After a push, wait until the checks have started, or GitHub can miss the label. It doesn't run after a
  push, because reviews use the limits of the Claude subscription. A pull request with only READMEs or images gets no review.
- **Visible:** the diff and the files of the repo.
- **Hidden:** everything that explains the choices: `CLAUDE.md`, `.claude/`, `documents/project/`, the history of each spec, the text of
  the pull request, commit messages, issues and other reviews. The list of hidden files is in `reviews/selection.ts`.
- **Instructions:** the text that the reviewer gets is in `reviews/prompt.md`.
- **Token:** the secret `CLAUDE_CODE_OAUTH_TOKEN` is valid for one year. To replace it, run `claude setup-token` and save the new token
  in the settings of the repo, under *Secrets and variables*, *Actions*.
