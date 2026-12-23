# Robot

## Document Overview

### Goal of this document

Say what the finished robot must do as a whole. These are the overarching specs: the specs on the other pages work them out in
detail.

### Document structure

One section with the overarching specs. The topic code is `ROB`.

All specs on this page belong to the version *walking robot*.

### Reading instructions

Read this page first, for the big picture. Then go to [the leg](leg.md) or [the software](software.md) for the details.
The format of a spec and the meaning of each status are explained in [the spec overview](README.md).

---

## Overarching specs

| Code | Short description | Status |
|---|---|---|
| [HEX-ROB-001](#hex-rob-001-walk-around-the-house) | Walk around the house | 🔵 New |
| [HEX-ROB-002](#hex-rob-002-controlled-by-the-user) | Controlled by the user | 🔵 New |
| [HEX-ROB-003](#hex-rob-003-safe-to-use-at-home) | Safe to use at home | 🔵 New |
| [HEX-ROB-004](#hex-rob-004-try-it-in-a-simulator-first) | Try it in a simulator first | 🔵 New |
| [HEX-ROB-005](#hex-rob-005-software-that-is-easy-to-maintain) | Software that is easy to maintain | 🔵 New |

### HEX-ROB-001: Walk around the house

🔵 **New** · Revision 1 · Overarching specs: *None*

> The robot **must** walk on the flat floors of a house, including slippery ones.

The main goal of the project. Stairs, thresholds and outdoor ground are not part of it.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-ROB-002: Controlled by the user

🔵 **New** · Revision 1 · Overarching specs: *None*

> The user **must** be able to control the robot from a computer or a phone.

The robot must become autonomous later, so remote control stays simple.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-ROB-003: Safe to use at home

🔵 **New** · Revision 1 · Overarching specs: *None*

> The robot **must not** hurt people, and **must not** damage itself or the house.

It moves around in a home, with strong servos and a lot of current.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-ROB-004: Try it in a simulator first

🔵 **New** · Revision 1 · Overarching specs: *None*

> The user **must** be able to try a movement in a simulator before the robot does it.

A mistake in the simulator costs nothing, and a mistake on the robot can break a part.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-ROB-005: Software that is easy to maintain

🔵 **New** · Revision 1 · Overarching specs: *None*

> The owner **must** be able to understand the software, build it again later and find out what went wrong.

Learning from the code is one of the goals of the project.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>
