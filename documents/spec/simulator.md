# Simulator

## 1. Document Overview

### 1.1 Goal of this document

This document defines what the simulator of the robot must do.

### 1.2 Document structure

- [Specs](#2-specs), topic code `SIM`

The format of the specs is defined in [Specification](README.md).

---

## 2. Specs

| Code | Short description | Status |
|---|---|---|
| [HEX.SIM.001](#hexsim001-3d-view-of-the-robot) | 3D view of the robot | 🔵 New |
| [HEX.SIM.002](#hexsim002-simulation-of-every-movement) | Simulation of every movement | 🔵 New |
| [HEX.SIM.003](#hexsim003-same-movement-as-the-real-robot) | Same movement as the real robot | 🔵 New |

<table>
<tr><td width="1000">

### HEX.SIM.001: 3D view of the robot

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-simulation-before-execution)

</td></tr>
<tr><td>

The simulator **must** show the robot in 3D on the user's computer.

</td></tr>
<tr><td>

A movement is easier to assess visually than from a list of angles.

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

### HEX.SIM.002: Simulation of every movement

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-simulation-before-execution)

</td></tr>
<tr><td>

The user **must** be able to try every movement in the simulator before the real robot does it.

</td></tr>
<tr><td>

No movement may exist on the real robot only.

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

### HEX.SIM.003: Same movement as the real robot

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.005](robot.md#hexrob005-simulation-before-execution)

</td></tr>
<tr><td>

The simulator and the real robot **must** make the same movement for the same command.

</td></tr>
<tr><td>

A test in the simulator is only meaningful when the real robot behaves in the same way.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>
