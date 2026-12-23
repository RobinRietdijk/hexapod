# Movement

## 1. Document Overview

### 1.1 Goal of this document

This document defines how the robot and its legs must move.

### 1.2 Document structure

- [Specs](#2-specs), topic code `MOVE`

The format of the specs is defined in [Specification](README.md).

---

## 2. Specs

| Code | Short description | Status |
|---|---|---|
| [HEX.MOVE.001](#hexmove001-rest-position) | Rest position | 🔵 New |
| [HEX.MOVE.002](#hexmove002-move-a-foot-to-a-chosen-point) | Move a foot to a chosen point | 🔵 New |
| [HEX.MOVE.003](#hexmove003-repeat-a-walking-step) | Repeat a walking step | 🔵 New |
| [HEX.MOVE.004](#hexmove004-endurance-of-10-minutes) | Endurance of 10 minutes | 🔵 New |
| [HEX.MOVE.005](#hexmove005-no-tension-on-cables) | No tension on cables | 🔵 New |

<table>
<tr><td width="1000">

### HEX.MOVE.001: Rest position

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house)

</td></tr>
<tr><td>

The robot **must** be able to go to a rest position.

</td></tr>
<tr><td>

The rest position is a known and safe position in which every movement can start and end.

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

### HEX.MOVE.002: Move a foot to a chosen point

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house)

</td></tr>
<tr><td>

Each leg **must** be able to move its foot to a point the user chooses. The foot **must** end within 1 cm of that point.

</td></tr>
<tr><td>

Walking consists of a series of foot positions. This spec is therefore the basis of every movement.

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

### HEX.MOVE.003: Repeat a walking step

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house)

</td></tr>
<tr><td>

Each leg **must** be able to repeat a walking step until the user stops it.

</td></tr>
<tr><td>

In a walking step, the foot is lifted, moved forward, lowered and pushed back.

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

### HEX.MOVE.004: Endurance of 10 minutes

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house)

</td></tr>
<tr><td>

Each leg **must** repeat the walking step for 10 minutes without a servo failing, hitting its end stop or getting too hot.

</td></tr>
<tr><td>

A servo is too hot when a finger cannot be kept on it. A thermometer is therefore not required.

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

### HEX.MOVE.005: No tension on cables

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house), [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

A movement **must not** pull on a cable.

</td></tr>
<tr><td>

A cable under tension can come loose or break after many steps.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>
