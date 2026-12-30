---
name: claude-reviews
description: How to ask for and handle the reviews that Claude writes on pull requests. Use before opening or updating a pull request, when a pull request gets a review by Claude, and when the owner asks for one.
---

# Reviews by Claude

A review by Claude looks at a pull request with fresh eyes: it knows the repo, but not the conversation behind the
change. The review is a comment on the pull request. It is advice, and never blocks a merge. How it works, and how to change or remove
it, is in [`cicd/reviews/README.md`](../../../cicd/reviews/README.md).

## Before the review

- Write the description as the `git` skill says, under *Pull request*. The reviewer checks the change against its goal.
- The owner decides when a review runs, because it uses the limits of their subscription. Start one only when the owner asks
  for it. Suggest a review when a change is large or risky.
- How to start one is in [`cicd/reviews/README.md`](../../../cicd/reviews/README.md#use).

## After the review

- When you continue with a pull request, first look at all its reviews by Claude. Every point that has no answer and isn't fixed is still open, also when the
  review is from an earlier conversation, or a newer review doesn't mention it. Handle those points first.
- Read the review before asking the owner to merge. Check every point yourself before changing anything, because the reviewer can be
  wrong. A reviewer always finds something, and fixing everything makes the result more complicated than needed.
- When it says that the goal is not reached, change the work. Change the goal only after the owner agrees.
- **Must fix:** fix the points that are right. A point about the text of a spec goes to the owner, with a proposed fix.
- **Optional:** follow a point only when it makes things simpler, or when the owner wants it.
- Answer in one comment on the pull request: what is fixed, and for every point that is not, briefly the reason. The owner can
  then decide otherwise.
- A new review checks whether each point is fixed or has a good reason. Don't start one after the fixes: tell the owner that it is possible,
  and they decide.
