---
name: docs
description: Which documents to update after a change, where new information belongs, and how to add or change a spec. Use before opening or updating a pull request, when the owner asks for a new or changed spec, and when writing or editing any README or page in documents/.
---

# Docs in this repo

## After a change

Go through this table before opening the pull request, and again when the pull request changes. Update the documents in the
same pull request.

| The change | Update |
|---|---|
| makes something in a README untrue | the README of that part, and the pages beside it |
| adds a new part | a README next to its files, and a link in the main `README.md` |
| meets a spec, with its test or check done | the status of the spec |
| makes a new version of a part | `documents/project/history.md` |
| fails, or shows a new risk | `documents/project/lessons.md` |
| finishes or starts a roadmap item, or changes a decision or the available parts | `documents/project/roadmap.md`, at most one page |

If the change doesn't do what a spec says, correct the change. Never change a spec to make finished work fit.

## Where information belongs

- **README of a part:** only what exists now. No plans, open questions, history or failed ideas.
- **`documents/spec/`:** what the finished robot must do.
- **`documents/project/`:** roadmap, history and lessons.
- **GitHub issue:** details, progress, to-dos and plans that end. Don't make a document for these.

Never mix these kinds. Write each fact in one place, and link to it from the others.

## Writing style

Write everything in `documents/` as an official document:

- Formal and impersonal: no "we", "you" or "let's".
- No contractions, such as "can't" and "doesn't".
- Simple English, in complete sentences where possible.
- Every page except `documents/README.md` starts with a Document Overview: the goal and the structure. Copy the headings from an
  existing page. Only `documents/spec/README.md` also has reading instructions.
- Number all chapters and sub-chapters: `## 2. Movement`, `### 2.1 Speed`. Specs have a code instead of a number.
- After renumbering, correct the links to those headings.

## Adding or changing a spec

A spec has a purpose, and only the owner decides to add, change or drop one. If a spec seems wrong, impossible or missing,
point it out first: name the spec, give the reason, and propose a fix. Follow these steps only after the owner agrees, and
before the work on it starts.

1. Read `documents/spec/README.md`. It has the format, the template and the statuses.
2. Ask the owner about anything that is missing. Don't choose a number, limit or behaviour silently.
3. Look for existing specs that say the same or the opposite, and for specs that link to the one that changes.
4. Check that it is a spec: it must say what the robot or its software does, or which quality must be proven, such as a test for
   every spec. A rule about how the work is done, such as how to write comments or pull requests, belongs in a skill.
5. Write the change:
   - One demand per spec. If one half can be met without the other, make two specs.
   - Put it with its topic, such as safety, not with a part. A part gets its own topic only for specs that apply to nothing else.
   - Write about the finished robot. When it applies to the version being built, add its code to the issue of that version.
   - Set the revision to today's date, and add a row at the top of the history with the change and the reason.
   - Set the status, in the spec and in the table at the start of its chapter.
   - To drop a spec, set it to *Dropped* and keep it on the page. Never delete it or reuse its code.
6. Put the change in its own pull request. List every detail the owner didn't give under "Please check".
7. Start building after the owner has merged it.

When a spec is met, only its status changes to *Active*. The revision and the history stay the same.

## Check

Run this from the main folder, and fix what it reports:

```bash
python3 .claude/skills/docs/scripts/check_docs.py
```

It finds broken links, missing Document Overviews, wrong chapter numbers, incomplete specs, codes that are used twice, statuses that differ
between a spec and its table, and informal words. It can't see whether the text is true, so read that yourself.
