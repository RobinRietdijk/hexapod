# Specification

## Document Overview

### Goal of this document

This document defines the format of all specifications (specs). Together, the specs define what the finished robot must do. They
are the source of truth: every feature that is built must be based on a spec.

### Document structure

- **Format of a spec:** the elements of a spec, and the template.
- **Status:** the meaning of each status.
- **Changing a spec:** the procedure for changing or dropping a spec.

The specs are recorded in the other documents in this folder, with one document per topic. The Document Overview of each document
lists its topic codes and the version of the robot to which it applies: *working leg*, *walking robot* or *later*.

### Reading instructions

This document must be read before a spec is written or changed. The current state of a part is not described here, but in the
README of that part. The [main README](../../README.md) lists all parts.

## Format of a spec

| Element | Content |
|---|---|
| Code | `HEX-<topic>-<number>`, such as `HEX-LEG-001`. `HEX` identifies this repository. Issues, code and tests refer to this code. A code never changes and is never reused. |
| Short description | A title of a few words, in the heading next to the code. |
| Spec | One or two sentences with **must** or **must not**. The text is testable and states what is required, not how it is built. |
| Description | The reason for the spec, the meaning of its terms and, where useful, an example. |
| Overarching specs | Links to the higher-level specs to which this spec contributes, or *None*. |
| Status | *New*, *Active*, *Changed* or *Dropped*, each with its own colour. |
| Revision | Starts at 1 and increases by one with each change to the spec. |
| History | One row per revision, with the date, the change and the reason. |

An overarching spec can only be active when all specs that link to it are active.

### Template

```markdown
### HEX-TOPIC-001: Short description

🔵 **New** · Revision 1 · Overarching specs: [HEX-TOPIC-000](page.md#heading-of-that-spec)

> The robot **must** ...

The reason for the spec, and the meaning of its terms.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | YYYY-MM-DD | First version |

</details>
```

### Overview table

Every section starts with a table of its specs, so that long documents remain easy to scan:

```markdown
| Code | Short description | Status |
|---|---|---|
| [HEX-TOPIC-001](#hex-topic-001-short-description) | Short description | 🔵 New |
```

## Status

| Status | Meaning |
|---|---|
| 🔵 New | Agreed, but not yet built and verified. |
| 🟢 Active | Built, and verified with a test or a written check. |
| 🟠 Changed | Changed after it was active. The existing work must be updated and verified again. |
| ⚫ Dropped | No longer applicable. The spec remains in the document, so that its code is not reused and the reason is preserved. |

A new spec that changes before it is built keeps the status *New*.

## Changing a spec

1. The spec is changed first, with the approval of the owner. The code is changed afterwards.
2. The revision is increased, and a row is added to the history with the change and the reason.
3. The status is updated in the spec and in the table at the start of its section.

Dropping a spec counts as a change. A transition to *Active* does not, and leaves the revision unchanged.
