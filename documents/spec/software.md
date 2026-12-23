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
| [HEX-SOFT-001](#hex-soft-001-latest-lts-version) | Latest LTS version | 🔵 New |
| [HEX-SOFT-002](#hex-soft-002-pinned-versions) | Pinned versions | 🔵 New |
| [HEX-SOFT-003](#hex-soft-003-separate-updates) | Separate updates | 🔵 New |
| [HEX-SOFT-004](#hex-soft-004-raspberry-pi-os) | Raspberry Pi OS | 🔵 New |

### HEX-SOFT-001: Latest LTS version

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> All software **must** use the latest long-term support (LTS) version. Where there is no LTS, it **must** use the latest stable version.

LTS versions receive fixes for a long period. Rust, for example, has no LTS version: only the newest stable version receives fixes.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-002: Pinned versions

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> Every version **must** be pinned.

Builds made at different times then use the same software. The exact versions are recorded in the code, not in this document.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-003: Separate updates

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> An update of external software **must** be made in its own pull request.

The cause of a problem after an update is then easy to find.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-004: Raspberry Pi OS

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> The Raspberry Pi **must** run the 64-bit Raspberry Pi OS, starting from a fresh install.

With a fresh install, every setup step is known and can be repeated.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

---

## Code

| Code | Short description | Status |
|---|---|---|
| [HEX-SOFT-005](#hex-soft-005-rust-with-shared-geometry) | Rust with shared geometry | 🔵 New |
| [HEX-SOFT-006](#hex-soft-006-readable-code) | Readable code | 🔵 New |
| [HEX-SOFT-007](#hex-soft-007-comment-on-every-function) | Comment on every function | 🔵 New |
| [HEX-SOFT-008](#hex-soft-008-few-comments-inside-functions) | Few comments inside functions | 🔵 New |
| [HEX-SOFT-009](#hex-soft-009-verification-of-every-spec) | Verification of every spec | 🔵 New |

### HEX-SOFT-005: Rust with shared geometry

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software), [HEX-ROB-004](robot.md#hex-rob-004-simulation-before-execution)

> The simulator and the controller **must** be written in Rust and share the code for the leg's geometry.

Shared code prevents differences between the two. Learning Rust is one of the purposes of the project.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-006: Readable code

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> A reader **must** be able to understand a function by reading its code.

This requires clear names, small functions and one task per function.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-007: Comment on every function

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> Every function **must** have a comment that says what it does.

The comment states the reason only where it is not obvious.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-008: Few comments inside functions

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> Comments inside a function **must** be rare.

Code that requires a comment to be understood is first made clearer.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-009: Verification of every spec

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> Every spec **must** have an automatic test, or a written check where a test is not possible.

Without verification, it is unknown whether a spec is met. The test or check refers to the code of the spec.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

---

## Messages and logs

| Code | Short description | Status |
|---|---|---|
| [HEX-LOG-001](#hex-log-001-simple-english) | Simple English | 🔵 New |
| [HEX-LOG-002](#hex-log-002-content-of-problem-messages) | Content of problem messages | 🔵 New |
| [HEX-LOG-003](#hex-log-003-units) | Units | 🔵 New |
| [HEX-LOG-004](#hex-log-004-logs-on-the-raspberry-pi) | Logs on the Raspberry Pi | 🔵 New |
| [HEX-LOG-005](#hex-log-005-limited-log-size) | Limited log size | 🔵 New |

### HEX-LOG-001: Simple English

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> All messages, logs, code and documents **must** be in simple English.

A single, simple language keeps all text easy to read and search.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LOG-002: Content of problem messages

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> A message about a problem **must** state what happened, where it happened and what the user can do about it.

Example: "Femur servo: 140° asked, the maximum is 125°. The leg did not move. Choose a point closer to the leg."

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LOG-003: Units

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> Lengths **must** be in millimetres, angles in degrees and times in seconds, always with the unit shown.

A number without a unit is easily misread.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LOG-004: Logs on the Raspberry Pi

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> Logs **must** be kept on the Raspberry Pi, with the date and time on every line.

The logs show what happened, and in which order.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LOG-005: Limited log size

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-maintainable-software)

> The oldest logs **must** be deleted automatically, so that the logs never use more than 100 MB.

This prevents the memory card from filling up.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>
