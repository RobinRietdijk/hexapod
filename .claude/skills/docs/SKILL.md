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
| meets a spec, with its test or check done | the status of the spec, and `documents/project/checks.md` for a written check |
| makes a new version of a part | `documents/project/history.md` |
| fails, or shows a new risk | `documents/project/lessons.md` |
| finishes or starts a roadmap item, or changes a decision or the available parts | `documents/project/roadmap.md`. Keep it short: details go in the issues |

If the change doesn't do what a spec says, correct the change. Never change a spec to make finished work fit.

## Where information belongs

- **README of a part:** only what exists now. No plans, open questions, history or failed ideas.
- **`documents/spec/`:** what the finished product must do.
- **`documents/project/`:** roadmap, history, lessons, and the written checks that prove specs.
- **Issue:** details, progress, to-dos and plans that end. Don't make a document for these.

Never mix these kinds. Write each fact in one place, and link to it from the others.

## Writing style

Write everything in `documents/` as an official document:

- Formal and impersonal: no "we", "you" or "let's".
- No contractions, such as "can't" and "doesn't".
- Simple English, in complete sentences where possible.
- Every page except `documents/README.md` starts with a Document Overview: the goal and the structure. Copy the headings from an
  existing page. Only `documents/spec/README.adoc` also has reading instructions.
- Number all chapters and sub-chapters: `## 2. Chapter`, `### 2.1 Sub-chapter`. In `documents/spec/`, leave the numbers out: the
  build adds them.
- After renumbering, correct the links to those headings.

## Adding or changing a spec

A spec has a purpose, and only the owner decides to add, change or drop one. If a spec seems wrong, impossible or missing,
point it out first: name the spec, give the reason, and propose a fix. Follow these steps only after the owner agrees, and
before the work on it starts.

1. Read `documents/spec/README.adoc`. It has the format, the template and the statuses.
2. Ask the owner about anything that is missing. Don't choose a number, limit or behaviour silently.
3. Look for existing specs that say the same or the opposite, and for specs that link to the one that changes. Work from broad to
   detailed: first the overarching spec, then the specs that work it out. When a detail shows that a broader spec is wrong or
   incomplete, propose to change that one first.
4. Check that it is a spec: it must say what the product does, or which quality must be proven. A rule about how
   the work is done belongs in a skill.
5. Write the change:
   - One demand per spec. If one half can be met without the other, make two specs.
   - Put it with its topic, not with a part. A part gets its own topic only for specs that apply to nothing else.
   - Write about the finished product. When it applies to the version being built, add its code to the issue of that version.
   - Set the revision to today's date, and add a line at the top of the history with the change and the reason.
   - Set the status. The tables, the contents and the links between specs are generated from the specs.
   - To drop a spec, set it to *Dropped* and keep it on the page. Never delete it or reuse its code.
6. Put the change in its own pull request. List every detail the owner didn't give under "Please check".
7. Start building after the owner has merged it.

When a spec is met, only its status changes to *Active*. The revision and the history stay the same.

A new topic gets its own `.adoc` page, also when it has no specs yet. Copy the start of an existing page, and add the page to the table in
`documents/spec/README.adoc`. The build only includes the pages in that table. The name of the file can only have letters without accents, digits,
`-` and `_`, such as `user-guide.adoc`.

Put the images of the specs in `documents/spec/` too, or in a folder in it. The build can't read them anywhere else.

## Building the spec document

The text is in the `.adoc` pages in `documents/spec/`. [The page of the platform](../git/platform.md#the-spec-document) says when the web page and the PDF
are built from it, and where they end up.

Never commit the built files. To build them yourself, in `out/spec/`, which Git ignores:

```bash
pnpm -C cicd install
pnpm -C cicd build-spec
```

The build needs Node.js and pnpm. The first time, also run `pnpm -C cicd exec playwright install chromium`, for the
browser that makes the PDF. Do that again after an update of Playwright, because each version has its own browser. When a cloud session refuses the
download, the owner must allow `cdn.playwright.dev` in the network settings of the cloud environment. Add `--separate` to the last command to also get a document per topic. Look at the web
page and the PDF after changing a style or template.

The logo on the cover, which is also the icon of the web page, is the file with the name `logo` in `cicd/spec-document/`. To change it, replace that file. It can
be an `.svg`, `.png`, `.jpg`, `.jpeg` or `.webp`, and there can only be one logo.
Then match the first two colours in `colors.css`, in the same folder, to the new logo. All other colours of the web page and the PDF follow from them.

## Check

After a change in `documents/spec/`, in the written checks, or in the tests that name specs, run this from the main folder, and fix what it reports:

```bash
pnpm -C cicd install
pnpm -C cicd check-specs
```

It checks the structure of the pages with specs, and looks in all files for the proof of active specs. It finds:

- everything that doesn't follow the format in `documents/spec/README.adoc`, or that the build would leave out or show wrongly
- broken links between the pages or to a spec, and links that don't work in the built document. There, only `xref:` to a page with specs and a
  full web address work
- images that don't exist or are outside `documents/spec/`
- a demand without *must* or *must not*
- codes that are used twice, don't exist, or belong to another topic or project
- overarching specs that lead back to the same spec
- an active overarching spec with a new or changed spec below it
- an active spec without a test or written check, and a test or check of a spec that doesn't exist. The `specs` skill says how they name
  a spec.

[The page of the platform](../git/platform.md#checks) says when this check also runs by itself. The script is in [`cicd/`](../../../cicd/README.md). After
changing it or the build of the spec document, also run the tests: `pnpm -C cicd test`.

Nothing checks the rest, so read every changed document yourself. Look at the writing style, the Document Overview, the numbers of
the chapters, the links, the history of a changed spec, and whether the text is true.
