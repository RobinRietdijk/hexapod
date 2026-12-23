# Software

## Document Overview

### Goal of this document

Say what all our software must meet: the simulator, the controller and the scripts.

### Document structure

- [Versions](#versions), topic code `SOFT`
- [Code](#code), topic code `SOFT`
- [Messages and logs](#messages-and-logs), topic code `LOG`

All specs on this page belong to the version *working leg*.

### Reading instructions

Read this page before writing any software. What the software makes the leg do is on [the page of the leg](leg.md).
The format of a spec and the meaning of each status are explained in [the spec overview](README.md).

---

## Versions

| Code | Short description | Status |
|---|---|---|
| [HEX-SOFT-001](#hex-soft-001-latest-lts-version) | Latest LTS version | 🔵 New |
| [HEX-SOFT-002](#hex-soft-002-pinned-versions) | Pinned versions | 🔵 New |
| [HEX-SOFT-003](#hex-soft-003-separate-updates) | Separate updates | 🔵 New |
| [HEX-SOFT-004](#hex-soft-004-raspberry-pi-os) | Raspberry Pi OS | 🔵 New |

### HEX-SOFT-001: Latest LTS version

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> All software **must** use the latest long-term support (LTS) version. Where there is no LTS, it **must** use the latest stable version.

LTS versions get fixes for a long time. Rust, for example, has no LTS: only its newest stable version gets fixes.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-002: Pinned versions

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> Every version **must** be pinned.

A build today and a build next year then use the same software. The exact versions are in the code, not in the spec.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-003: Separate updates

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> An update of other software **must** come in its own pull request.

When something breaks after an update, it is clear where to look.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-004: Raspberry Pi OS

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> The Raspberry Pi **must** run the 64-bit Raspberry Pi OS, starting from a fresh install.

A fresh install means that every step to set it up is known and can be repeated.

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
| [HEX-SOFT-009](#hex-soft-009-every-spec-is-checked) | Every spec is checked | 🔵 New |

### HEX-SOFT-005: Rust with shared geometry

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain), [HEX-ROB-004](robot.md#hex-rob-004-try-it-in-a-simulator-first)

> The simulator and the controller **must** be written in Rust and share the code for the leg's geometry.

With one piece of code, the two can't drift apart. Learning some Rust is one of the goals of the project.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-006: Readable code

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> A reader **must** be able to understand a function by reading its code.

That takes clear names, small functions and one task per function.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-007: Comment on every function

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> Every function **must** have a comment that says what it does.

The comment says why only where the reason isn't obvious.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-008: Few comments inside functions

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> Comments inside a function **must** be rare.

If code needs a comment to be understood, make the code clearer first.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SOFT-009: Every spec is checked

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> Every spec **must** have an automatic test, or a written check where a test isn't possible.

Without a check, nobody knows if a spec is met. The test or check names the code of the spec.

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
| [HEX-LOG-002](#hex-log-002-helpful-problem-messages) | Helpful problem messages | 🔵 New |
| [HEX-LOG-003](#hex-log-003-units) | Units | 🔵 New |
| [HEX-LOG-004](#hex-log-004-logs-on-the-raspberry-pi) | Logs on the Raspberry Pi | 🔵 New |
| [HEX-LOG-005](#hex-log-005-limited-log-size) | Limited log size | 🔵 New |

### HEX-LOG-001: Simple English

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> All messages, logs, code and documents **must** be in simple English.

One language everywhere, that is easy to read and search.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LOG-002: Helpful problem messages

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> A message about a problem **must** say what happened, where, and what the user can do about it.

For example: "Femur servo: 140° asked, the maximum is 125°. The leg did not move. Choose a point closer to the leg."

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LOG-003: Units

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> Lengths **must** be in millimetres, angles in degrees and times in seconds, always with the unit shown.

A number without a unit is easy to misread.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LOG-004: Logs on the Raspberry Pi

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> Logs **must** be kept on the Raspberry Pi, with the date and time on every line.

They show afterwards what happened, and in which order.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LOG-005: Limited log size

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-005](robot.md#hex-rob-005-software-that-is-easy-to-maintain)

> The oldest logs **must** be deleted automatically, so logs never use more than 100 MB.

The memory card must not fill up.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>
