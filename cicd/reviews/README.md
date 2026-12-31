# Reviews by Claude

Claude reviews a pull request like a colleague in the team who knows the project and the issue, but was not there when the change was
made. It looks for mistakes, questions the decisions and the direction of the solution, and checks whether the goal is reached and
the specs and the git rules are followed. It works for any kind of project, with or without code. The review is a comment on the pull
request. It is advice, and never blocks a merge.

## Use

On GitHub, open *Actions*, *Pipeline*, *Run workflow*. Choose the branch of the pull request under *Use workflow from*, and the job
*Review by Claude*. Doing it again gives a new review. A review never starts by itself, because it uses the limits of the Claude
subscription.

Claude can start it with the branch of the pull request:
`gh api repos/RobinRietdijk/hexapod/actions/workflows/pipeline.yml/dispatches -f ref=<branch> -f 'inputs[job]=Review by Claude'`

- **Fresh eyes:** the reviewer doesn't know the conversation in which the change was made. So it judges the result, not the reasoning
  of the author.
- **Earlier points:** a new review on the same pull request first reads all earlier reviews and replies. For each point that wasn't closed yet, it says
  whether it is fixed, left out for a good reason, or still open. It checks this in the files. A point that nobody
  answered or fixed is open, so it isn't forgotten when nobody was watching.
- **Any format works:** Claude looks for the issue by itself. Without an issue or a description, it says which goal it assumed.
- **Access:** Claude can read all files of the repo, the pull request, and the issues. It can't change or run anything.

No review appears when you choose `main`, when the branch has no open pull request, when the pull request has merge conflicts, or when
it comes from a fork. The run then fails, and says why.

The review is a job of the pipeline, and shows up under *Validate*. The required check, `Validate / Result`, doesn't wait for it, so a review that
fails or is still running never blocks a merge.

## Set up

1. Run `claude setup-token` on your computer. On GitHub, open *Settings*, *Secrets and variables*, *Actions*, and save the token as a
   repository secret with the name `CLAUDE_CODE_OAUTH_TOKEN`. Never put it in a file. It is valid for one year, and the same steps
   replace it.
2. Merge the workflows to `main`. GitHub only shows the button *Run workflow* for a workflow that is there.

## Change

| What | Where |
| --- | --- |
| The instructions of the reviewer | [`prompt.md`](prompt.md) |
| The model | the top of [`claude-review.yml`](../../.github/workflows/claude-review.yml) |
| The version of Claude Code | the top of the same file. Renovate proposes [updates](../README.md#update-the-versions) |
| How Claude prepares for a review and handles the findings | [the skill `claude-reviews`](../../.claude/skills/claude-reviews/SKILL.md) |

## Remove

The reviews are optional. Do these steps in one commit, because the pipeline doesn't start when it refers to a file that is gone:

1. Delete `.github/workflows/claude-review.yml`, `.claude/skills/claude-reviews/` and this folder.
2. In `.github/workflows/pipeline-validate.yml`, delete the job `review`, the step *No review on main*, and the part `secrets` at the top.
3. In `.github/workflows/pipeline.yml`, delete the parts `permissions` and `secrets` of the job `validate`, with their comment.
4. In the same file, delete `Review by Claude` from the list of jobs.
5. In `renovate.json5`, delete the part `customManagers`, unless it has other versions than the one of Claude Code.
6. Delete every mention that this command still finds:
   `git grep -n -i -e claude-review -e cicd/reviews -e "by claude" -e "claude code for" -e "version of claude code" -e "for the reviews" -e "except the review" -e "be reviewed" -e "review on main" -e CLAUDE_MODEL -e CLAUDE_CODE_OAUTH_TOKEN`

Then delete the secret on GitHub, if it exists.
