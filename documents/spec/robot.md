# Robot

## 1. Document Overview

### 1.1 Goal of this document

This document defines what the finished robot must do as a whole. It contains the overarching specs, which are worked out in the
other specification documents.

### 1.2 Document structure

- [Overarching specs](#2-overarching-specs), topic code `ROB`

The format of the specs is defined in [Specification](README.md).

---

## 2. Overarching specs

| Code | Short description | Status |
|---|---|---|
| [HEX.ROB.001](#hexrob001-walk-around-the-house) | Walk around the house | 🔵 New |
| [HEX.ROB.002](#hexrob002-controlled-by-the-user) | Controlled by the user | 🔵 New |
| [HEX.ROB.003](#hexrob003-safe-use-at-home) | Safe use at home | 🔵 New |
| [HEX.ROB.004](#hexrob004-protection-against-unauthorised-access) | Protection against unauthorised access | 🔵 New |
| [HEX.ROB.005](#hexrob005-simulation-before-execution) | Simulation before execution | 🔵 New |
| [HEX.ROB.006](#hexrob006-maintainable-software) | Maintainable software | 🔵 New |

<table>
<tr><td width="1000">

### HEX.ROB.001: Walk around the house

🔵 **New** · Revision 2026-12-23 · Overarching specs: *None*

</td></tr>
<tr><td>

The robot **must** walk on the flat floors of a house, including slippery ones.

</td></tr>
<tr><td>

This is the main goal of the project. Stairs, thresholds and outdoor terrain are out of scope.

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

### HEX.ROB.002: Controlled by the user

🔵 **New** · Revision 2026-12-23 · Overarching specs: *None*

</td></tr>
<tr><td>

The user **must** be able to control the robot from a computer or a phone.

</td></tr>
<tr><td>

Autonomous behaviour is planned for a later version. Remote control is therefore kept simple.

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

### HEX.ROB.003: Safe use at home

🔵 **New** · Revision 2026-12-23 · Overarching specs: *None*

</td></tr>
<tr><td>

The robot **must not** hurt people, and **must not** damage itself or the house.

</td></tr>
<tr><td>

The robot operates in a home, with powerful servos and high currents.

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

### HEX.ROB.004: Protection against unauthorised access

🔵 **New** · Revision 2026-12-23 · Overarching specs: *None*

</td></tr>
<tr><td>

The robot **must** only accept commands from people who have been authorised by the owner.

</td></tr>
<tr><td>

The robot is connected to a network. Other people must not be able to take control of it.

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

### HEX.ROB.005: Simulation before execution

🔵 **New** · Revision 2026-12-23 · Overarching specs: *None*

</td></tr>
<tr><td>

The user **must** be able to try a movement in a simulator before the robot does it.

</td></tr>
<tr><td>

An error in the simulator has no consequences, whereas an error on the robot can break a part.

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

### HEX.ROB.006: Maintainable software

🔵 **New** · Revision 2026-12-23 · Overarching specs: *None*

</td></tr>
<tr><td>

It **must** be possible to rebuild the software at a later date, to verify that it works and to determine the cause of a problem.

</td></tr>
<tr><td>

The robot is developed over a long period. Problems must remain solvable during that period.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>
