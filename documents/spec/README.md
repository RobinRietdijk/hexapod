# Specification

## 1. Document Overview

### 1.1 Goal of this document

This document defines the format of all specifications (specs). Together, the specs define what the finished robot must do. They
are the source of truth: every feature that is built must be based on a spec.

### 1.2 Document structure

- **Format of a spec:** the elements of a spec, and the template.
- **Status:** the meaning of each status.
- **Changing a spec:** the procedure for changing or dropping a spec.

### 1.3 Reading instructions

The specs are recorded in the other documents in this folder:

| Document | Topic | Version |
|---|---|---|
| [Robot](robot.md) | The robot as a whole, with the overarching specs | *walking robot* |
| [Working leg](leg.md) | Movement, control, simulator and safety of one leg | *working leg* |
| [Software](software.md) | Versions, code, messages and logs | *working leg* |

Every chapter with specs starts with a table that links to them. Each spec is shown as a card:

<table>
<tr><td width="1000">

**Code: Short description**

🔵 **Status** · Revision: date of the last change · Overarching specs: links to the higher-level specs

</td></tr>
<tr><td>

The spec itself: what the robot **must** or **must not** do.

</td></tr>
<tr><td>

The description: the reason for the spec and the meaning of its terms.

<details>
<summary>History</summary>

The changes to the spec, with the newest at the top.

</details>

</td></tr>
</table>

## 2. Format of a spec

| Element | Content |
|---|---|
| Code | `HEX.<topic>.<number>`, such as `HEX.LEG.001`. `HEX` identifies this repository. Issues, code and tests refer to this code. A code never changes and is never reused. |
| Short description | A title of a few words, in the heading next to the code. |
| Spec | One or two sentences with **must** or **must not**. The text is testable and states what is required, not how it is built. |
| Description | The reason for the spec, the meaning of its terms and, where useful, an example. |
| Overarching specs | Links to the higher-level specs to which this spec contributes, or *None*. |
| Status | *New*, *Active*, *Changed* or *Dropped*, each with its own colour. |
| Revision | The date of the last change to the spec, written as `YYYY-MM-DD`. |
| History | One row per revision, with the change and the reason. The newest revision is at the top. Changes on the same day share one row. |

An overarching spec can only be active when all specs that link to it are active.

### 2.1 Template

Every spec is a card with three rows: the heading, the spec and the description. The empty lines are required, because GitHub does
not show the card correctly without them.

```markdown
<table>
<tr><td width="1000">

### HEX.TOPIC.001: Short description

🔵 **New** · Revision YYYY-MM-DD · Overarching specs: [HEX.TOPIC.000](page.md#heading-of-that-spec)

</td></tr>
<tr><td>

The robot **must** ...

</td></tr>
<tr><td>

The reason for the spec, and the meaning of its terms.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| YYYY-MM-DD | First version |

</details>

</td></tr>
</table>
```

### 2.2 Overview table

Every chapter with specs starts with a table of its specs, so that long documents remain easy to scan:

```markdown
| Code | Short description | Status |
|---|---|---|
| [HEX.TOPIC.001](#hextopic001-short-description) | Short description | 🔵 New |
```

## 3. Status

| Status | Meaning |
|---|---|
| 🔵 New | Agreed, but not yet built and verified. |
| 🟢 Active | Built, and verified with a test or a written check. |
| 🟠 Changed | Changed after it was active. The existing work must be updated and verified again. |
| ⚫ Dropped | No longer applicable. The spec remains in the document, so that its code is not reused and the reason is preserved. |

A new spec that changes before it is built keeps the status *New*.

## 4. Changing a spec

1. The spec is changed first, with the approval of the owner. The code is changed afterwards.
2. The revision is set to the date of the change, and a row is added to the history with the change and the reason.
3. The status is updated in the spec and in the table at the start of its chapter.

Dropping a spec counts as a change. A transition to *Active* does not, and leaves the revision unchanged.
