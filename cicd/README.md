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

Claude reviews a pull request without knowing anything about the choices behind it. This also shows whether the code and the specs
can be understood without an explanation. Each review is a comment on the pull request. It is advice, and never blocks a merge.

| Review | When | Sees | Looks for |
|---|---|---|---|
| Cold read | code changed | all code and tests, and the names of the changed files | what the code seems to do, and where the reader had to guess |
| Spec check | code changed | the same, plus the changed lines and the specs | bugs, differences from the specs, and missing tests |
| Spec read | specs changed | all specs, and the codes of the changed ones | contradictions, demands that can't be tested, unclear wording and gaps |

- **Start:** the reviews run when a pull request is opened or is no longer a draft. To run them again, add the label `review`. GitHub
  takes the label off again. After a push, wait until the checks have started, or GitHub can miss the label.
  The reviews don't run after a push, because they use the limits of the Claude subscription.
- **Hidden from every reviewer:** the text of the pull request, commit messages, issues, other reviews, `CLAUDE.md`, the skills, the
  READMEs of the parts, `documents/project/` and the history of each spec. `reviews/selection.ts` lists what is visible. Everything
  else is hidden.
- **Instructions:** the text that each reviewer gets is in `reviews/prompts/`.
- **Token:** the secret `CLAUDE_CODE_OAUTH_TOKEN` is valid for one year. To replace it, run `claude setup-token` and save the new token
  in the settings of the repo, under *Secrets and variables*, *Actions*.
