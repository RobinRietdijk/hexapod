# Messages and logs

## 1. Document Overview

### 1.1 Goal of this document

This document defines the language, content and storage of messages and logs.

### 1.2 Document structure

- [Specs](#2-specs), topic code `LOG`

The format of the specs is defined in [Specification](README.md).

---

## 2. Specs

| Code | Short description | Status |
|---|---|---|
| [HEX.LOG.001](#hexlog001-simple-english) | Simple English | 🔵 New |
| [HEX.LOG.002](#hexlog002-content-of-problem-messages) | Content of problem messages | 🔵 New |
| [HEX.LOG.003](#hexlog003-units) | Units | 🔵 New |
| [HEX.LOG.004](#hexlog004-logs-on-the-raspberry-pi) | Logs on the Raspberry Pi | 🔵 New |
| [HEX.LOG.005](#hexlog005-limited-log-size) | Limited log size | 🔵 New |
| [HEX.LOG.006](#hexlog006-date-and-time-in-logs) | Date and time in logs | 🔵 New |

<table>
<tr><td width="1000">

### HEX.LOG.001: Simple English

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

All messages and logs **must** be in simple English.

</td></tr>
<tr><td>

A single, simple language keeps all text easy to read and search.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

<table>
<tr><td width="1000">

### HEX.LOG.002: Content of problem messages

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

A message about a problem **must** state what happened, where it happened and what the user can do about it.

</td></tr>
<tr><td>

Example: "Femur servo: 140° asked, the maximum is 125°. The leg did not move. Choose a point closer to the leg."

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

<table>
<tr><td width="1000">

### HEX.LOG.003: Units

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

Lengths **must** be in millimetres, angles in degrees and times in seconds, always with the unit shown.

</td></tr>
<tr><td>

A number without a unit is easily misread.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

<table>
<tr><td width="1000">

### HEX.LOG.004: Logs on the Raspberry Pi

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

Logs **must** be kept on the Raspberry Pi.

</td></tr>
<tr><td>

The logs remain available after the connection with the user is closed.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

<table>
<tr><td width="1000">

### HEX.LOG.005: Limited log size

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

The oldest logs **must** be deleted automatically, so that the logs never use more than 100 MB.

</td></tr>
<tr><td>

This prevents the memory card from filling up.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

<table>
<tr><td width="1000">

### HEX.LOG.006: Date and time in logs

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

Every line in a log **must** show the date and time.

</td></tr>
<tr><td>

The logs show what happened, and in which order.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>
