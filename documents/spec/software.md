# Software

## Document Overview

### Goal of this document

This document defines the requirements for all software in this project: the simulator, the controller and the scripts.

### Document structure

- [Versions](#versions), topic code `SOFT`
- [Code](#code), topic code `SOFT`
- [Messages and logs](#messages-and-logs), topic code `LOG`

All specs in this document apply to the version *working leg*.

### Reading instructions

This document must be read before software is written. The behaviour of the leg is defined in [Working leg](leg.md).
The format of a spec and the meaning of each status are defined in [Specification](README.md).

---

## Versions

| Code | Short description | Status |
|---|---|---|
| [HEX.SOFT.001](#hexsoft001-latest-lts-version) | Latest LTS version | 🔵 New |
| [HEX.SOFT.002](#hexsoft002-pinned-versions) | Pinned versions | 🔵 New |
| [HEX.SOFT.003](#hexsoft003-separate-updates) | Separate updates | 🔵 New |
| [HEX.SOFT.004](#hexsoft004-raspberry-pi-os) | Raspberry Pi OS | 🔵 New |

<table>
<tr><td width="1000">

### HEX.SOFT.001: Latest LTS version

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

All software **must** use the latest long-term support (LTS) version. Where there is no LTS, it **must** use the latest stable version.

</td></tr>
<tr><td>

LTS versions receive fixes for a long period. Rust, for example, has no LTS version: only the newest stable version receives fixes.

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

### HEX.SOFT.002: Pinned versions

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

Every version **must** be pinned.

</td></tr>
<tr><td>

Builds made at different times then use the same software. The exact versions are recorded in the code, not in this document.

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

### HEX.SOFT.003: Separate updates

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

An update of external software **must** be made in its own pull request.

</td></tr>
<tr><td>

The cause of a problem after an update is then easy to find.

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

### HEX.SOFT.004: Raspberry Pi OS

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

The Raspberry Pi **must** run the 64-bit Raspberry Pi OS, starting from a fresh install.

</td></tr>
<tr><td>

With a fresh install, every setup step is known and can be repeated.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

---

## Code

| Code | Short description | Status |
|---|---|---|
| [HEX.SOFT.005](#hexsoft005-rust-with-shared-geometry) | Rust with shared geometry | 🔵 New |
| [HEX.SOFT.006](#hexsoft006-readable-code) | Readable code | 🔵 New |
| [HEX.SOFT.007](#hexsoft007-comment-on-every-function) | Comment on every function | 🔵 New |
| [HEX.SOFT.008](#hexsoft008-few-comments-inside-functions) | Few comments inside functions | 🔵 New |
| [HEX.SOFT.009](#hexsoft009-verification-of-every-spec) | Verification of every spec | 🔵 New |

<table>
<tr><td width="1000">

### HEX.SOFT.005: Rust with shared geometry

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software), [HEX.ROB.004](robot.md#hexrob004-simulation-before-execution)

</td></tr>
<tr><td>

The simulator and the controller **must** be written in Rust and share the code for the leg's geometry.

</td></tr>
<tr><td>

Shared code prevents differences between the two. Learning Rust is one of the purposes of the project.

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

### HEX.SOFT.006: Readable code

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

A reader **must** be able to understand a function by reading its code.

</td></tr>
<tr><td>

This requires clear names, small functions and one task per function.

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

### HEX.SOFT.007: Comment on every function

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

Every function **must** have a comment that says what it does.

</td></tr>
<tr><td>

The comment states the reason only where it is not obvious.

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

### HEX.SOFT.008: Few comments inside functions

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

Comments inside a function **must** be rare.

</td></tr>
<tr><td>

Code that requires a comment to be understood is first made clearer.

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

### HEX.SOFT.009: Verification of every spec

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

Every spec **must** have an automatic test, or a written check where a test is not possible.

</td></tr>
<tr><td>

Without verification, it is unknown whether a spec is met. The test or check refers to the code of the spec.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

---

## Messages and logs

| Code | Short description | Status |
|---|---|---|
| [HEX.LOG.001](#hexlog001-simple-english) | Simple English | 🔵 New |
| [HEX.LOG.002](#hexlog002-content-of-problem-messages) | Content of problem messages | 🔵 New |
| [HEX.LOG.003](#hexlog003-units) | Units | 🔵 New |
| [HEX.LOG.004](#hexlog004-logs-on-the-raspberry-pi) | Logs on the Raspberry Pi | 🔵 New |
| [HEX.LOG.005](#hexlog005-limited-log-size) | Limited log size | 🔵 New |

<table>
<tr><td width="1000">

### HEX.LOG.001: Simple English

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

All messages, logs, code and documents **must** be in simple English.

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

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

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

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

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

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

</td></tr>
<tr><td>

Logs **must** be kept on the Raspberry Pi, with the date and time on every line.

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

<table>
<tr><td width="1000">

### HEX.LOG.005: Limited log size

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-maintainable-software)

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
