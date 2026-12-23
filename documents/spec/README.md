# Spec

## Document Overview

### Goal of this document

Set the format of every spec. Together, the specs say what the finished robot must do. They are the source of truth: we build
what is written here, and nothing without a spec behind it.

### Document structure

- **Format of a spec:** the parts of a spec, and the template to copy.
- **Status:** what each status means.
- **Changing a spec:** what to do when a spec is wrong or no longer needed.

The specs themselves are on the other pages in this folder, one page per topic. Each page starts with its own Document Overview,
which lists its topic codes and the version of the robot it belongs to: *working leg*, *walking robot* or *later*.

### Reading instructions

Read this page before writing or changing a spec. To only read specs, go to the page of the topic. How a part works today is not
here but in the README of that part, listed in the [main README](../../README.md).

## Format of a spec

| Part | What it says |
|---|---|
| Code | `HEX-<topic>-<number>`, such as `HEX-LEG-001`. `HEX` stands for this repository. Issues, code and tests refer to this code. It never changes and is never reused. |
| Short description | A few words, in the heading next to the code. |
| Spec | One or two sentences with **must** or **must not**, that can be tested. It says what is needed, not how to build it. |
| Description | Why the spec exists, what its words mean, and an example where that helps. |
| Overarching specs | Links to the broader specs this one helps to meet, or *None*. |
| Status | *New*, *Active*, *Changed* or *Dropped*, each with its own colour. |
| Revision | Starts at 1, and goes up by one each time the spec changes. |
| History | One row per revision: the date, what changed and why. |

An overarching spec can only be active when all specs that link to it are active.

### Template

```markdown
### HEX-TOPIC-001: Short description

🔵 **New** · Revision 1 · Overarching specs: [HEX-TOPIC-000](page.md#heading-of-that-spec)

> The robot **must** ...

Why this is needed, and what its words mean.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | YYYY-MM-DD | First version |

</details>
```

### Overview table

Every section of a page starts with a table of its specs, so a long page stays easy to scan:

```markdown
| Code | Short description | Status |
|---|---|---|
| [HEX-TOPIC-001](#hex-topic-001-short-description) | Short description | 🔵 New |
```

## Status

| Status | Meaning |
|---|---|
| 🔵 New | Agreed, but not built and checked yet. |
| 🟢 Active | Built, and checked with its test or written check. |
| 🟠 Changed | Changed after it was active. What we built must be brought in line and checked again. |
| ⚫ Dropped | No longer applies. It stays on the page, so its code isn't reused and the reason isn't lost. |

A spec that is new and changes before it is built stays *New*.

## Changing a spec

1. Change the spec first, with the owner's approval, and only then the code.
2. Raise the revision, and add a row to the history that says what changed and why.
3. Set the status, in the spec and in the table at the start of its section. Dropping a spec also counts as a change. Becoming active does not, so the revision stays the same.
