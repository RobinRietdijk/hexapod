# Safety

## 1. Document Overview

### 1.1 Goal of this document

This document defines how people, the robot and the house must be protected against the movements of the robot.

### 1.2 Document structure

- [Specs](#2-specs), topic code `SAFE`

The format of the specs is defined in [Specification](README.md).

---

## 2. Specs

| Code | Short description | Status |
|---|---|---|
| [HEX.SAFE.001](#hexsafe001-no-movement-after-power-on) | No movement after power-on | 🔵 New |
| [HEX.SAFE.002](#hexsafe002-stop-time) | Stop time | 🔵 New |
| [HEX.SAFE.003](#hexsafe003-stop-when-the-connection-is-lost) | Stop when the connection is lost | 🔵 New |
| [HEX.SAFE.004](#hexsafe004-manual-cut-off-of-servo-power) | Manual cut-off of servo power | 🔵 New |
| [HEX.SAFE.005](#hexsafe005-refusal-of-unsafe-commands) | Refusal of unsafe commands | 🔵 New |
| [HEX.SAFE.006](#hexsafe006-joint-limits) | Joint limits | 🔵 New |

<table>
<tr><td width="1000">

### HEX.SAFE.001: No movement after power-on

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

The robot **must not** move after power-on until the user gives the start command.

</td></tr>
<tr><td>

A person may have their hands near the robot when the power is switched on.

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

### HEX.SAFE.002: Stop time

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

After the stop key is pressed, the robot **must** stop within 0.5 seconds and hold its position.

</td></tr>
<tr><td>

The robot holds its position, because a leg without power collapses.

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

### HEX.SAFE.003: Stop when the connection is lost

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

When the connection is lost while the user controls the robot, the robot **must** stop within 3 seconds and hold its position.

</td></tr>
<tr><td>

The stop key is not available without a connection. Autonomous behaviour in a later version does not depend on a connection.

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

### HEX.SAFE.004: Manual cut-off of servo power

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

There **must** be a physical means of cutting the power to the servos that works independently of the software.

</td></tr>
<tr><td>

This is the last resort when the software no longer responds.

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

### HEX.SAFE.005: Refusal of unsafe commands

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

The robot **must** refuse a command that cannot be carried out safely. It **must not** move, and it **must** state the reason.

</td></tr>
<tr><td>

An example is a point that is out of reach. The robot does not select a nearby point instead, because such a movement would be unexpected.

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

### HEX.SAFE.006: Joint limits

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

A command **must not** move a joint past its safe limits.

</td></tr>
<tr><td>

This applies to every command, including the walking step and the rest position.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>
