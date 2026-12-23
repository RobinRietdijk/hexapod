# Working leg

## Document Overview

### Goal of this document

This document defines what one complete leg on a stand must do, when moved by the software of this project.

### Document structure

- [Movement](#movement), topic code `LEG`
- [Control](#control), topic code `USE`
- [Simulator](#simulator), topic code `VIEW`
- [Safety](#safety), topic code `SAFE`

All specs in this document apply to the version *working leg*.

### Reading instructions

The specs for the software and its messages are in [Software](software.md). The current design of the leg is described in [its README](../../cad/leg/README.md).
The format of a spec and the meaning of each status are defined in [Specification](README.md).

---

## Movement

| Code | Short description | Status |
|---|---|---|
| [HEX.LEG.001](#hexleg001-rest-position) | Rest position | 🔵 New |
| [HEX.LEG.002](#hexleg002-move-the-foot-to-a-chosen-point) | Move the foot to a chosen point | 🔵 New |
| [HEX.LEG.003](#hexleg003-repeat-a-walking-step) | Repeat a walking step | 🔵 New |
| [HEX.LEG.004](#hexleg004-endurance-of-10-minutes) | Endurance of 10 minutes | 🔵 New |
| [HEX.LEG.005](#hexleg005-no-tension-on-cables) | No tension on cables | 🔵 New |

<table>
<tr><td width="1000">

### HEX.LEG.001: Rest position

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house)

</td></tr>
<tr><td>

The leg **must** be able to go to a rest position.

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

### HEX.LEG.002: Move the foot to a chosen point

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house)

</td></tr>
<tr><td>

The leg **must** be able to move its foot to a point the user chooses. The foot **must** end within 1 cm of that point.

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

### HEX.LEG.003: Repeat a walking step

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house)

</td></tr>
<tr><td>

The leg **must** be able to repeat a walking step until the user stops it.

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

### HEX.LEG.004: Endurance of 10 minutes

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house)

</td></tr>
<tr><td>

The leg **must** repeat the walking step for 10 minutes without a servo failing, hitting its end stop or getting too hot.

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

### HEX.LEG.005: No tension on cables

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.001](robot.md#hexrob001-walk-around-the-house), [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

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

---

## Control

| Code | Short description | Status |
|---|---|---|
| [HEX.USE.001](#hexuse001-text-program-over-ssh) | Text program over SSH | 🔵 New |
| [HEX.USE.002](#hexuse002-use-from-computer-and-phone) | Use from computer and phone | 🔵 New |
| [HEX.USE.003](#hexuse003-stop-key) | Stop key | 🔵 New |
| [HEX.USE.004](#hexuse004-list-of-commands) | List of commands | 🔵 New |

<table>
<tr><td width="1000">

### HEX.USE.001: Text program over SSH

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.002](robot.md#hexrob002-controlled-by-the-user)

</td></tr>
<tr><td>

The user **must** control the leg by typing commands in a text program on the Raspberry Pi, opened over SSH.

</td></tr>
<tr><td>

SSH provides secure access to the Raspberry Pi from another device. Remote control is kept limited, because autonomous behaviour is planned for a later version.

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

### HEX.USE.002: Use from computer and phone

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.002](robot.md#hexrob002-controlled-by-the-user)

</td></tr>
<tr><td>

The program **must** work from a computer, and from a phone with an SSH app.

</td></tr>
<tr><td>

A phone has a small screen and no physical keyboard. Commands and lines of text are therefore kept short.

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

### HEX.USE.003: Stop key

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.002](robot.md#hexrob002-controlled-by-the-user), [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

</td></tr>
<tr><td>

One key **must** stop the leg at any moment, without pressing Enter. The program **must** always show which key that is.

</td></tr>
<tr><td>

An emergency leaves no time to type a command or look up a key.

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

### HEX.USE.004: List of commands

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.002](robot.md#hexrob002-controlled-by-the-user)

</td></tr>
<tr><td>

The program **must** be able to list its commands, with an example of each.

</td></tr>
<tr><td>

The user does not need to memorise commands or consult a manual.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

---

## Simulator

| Code | Short description | Status |
|---|---|---|
| [HEX.VIEW.001](#hexview001-3d-view-of-the-leg) | 3D view of the leg | 🔵 New |
| [HEX.VIEW.002](#hexview002-simulation-of-every-movement) | Simulation of every movement | 🔵 New |
| [HEX.VIEW.003](#hexview003-same-movement-as-the-real-leg) | Same movement as the real leg | 🔵 New |

<table>
<tr><td width="1000">

### HEX.VIEW.001: 3D view of the leg

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.004](robot.md#hexrob004-simulation-before-execution)

</td></tr>
<tr><td>

The simulator **must** show the leg in 3D on the user's computer.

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

### HEX.VIEW.002: Simulation of every movement

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.004](robot.md#hexrob004-simulation-before-execution)

</td></tr>
<tr><td>

The user **must** be able to try every movement in the simulator before the real leg does it.

</td></tr>
<tr><td>

No movement may exist on the real leg only.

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

### HEX.VIEW.003: Same movement as the real leg

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.004](robot.md#hexrob004-simulation-before-execution)

</td></tr>
<tr><td>

The simulator and the real leg **must** make the same movement for the same command.

</td></tr>
<tr><td>

A test in the simulator is only meaningful when the real leg behaves in the same way.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>

---

## Safety

| Code | Short description | Status |
|---|---|---|
| [HEX.SAFE.001](#hexsafe001-no-movement-after-power-on) | No movement after power-on | 🔵 New |
| [HEX.SAFE.002](#hexsafe002-stop-time) | Stop time | 🔵 New |
| [HEX.SAFE.003](#hexsafe003-stop-when-the-connection-is-lost) | Stop when the connection is lost | 🔵 New |
| [HEX.SAFE.004](#hexsafe004-manual-cut-off-of-servo-power) | Manual cut-off of servo power | 🔵 New |
| [HEX.SAFE.005](#hexsafe005-refusal-of-unsafe-commands) | Refusal of unsafe commands | 🔵 New |
| [HEX.SAFE.006](#hexsafe006-joint-limits) | Joint limits | 🔵 New |
| [HEX.SAFE.007](#hexsafe007-home-network-only) | Home network only | 🔵 New |
| [HEX.SAFE.008](#hexsafe008-ssh-access-with-a-key-only) | SSH access with a key only | 🔵 New |

<table>
<tr><td width="1000">

### HEX.SAFE.001: No movement after power-on

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

</td></tr>
<tr><td>

The leg **must not** move after power-on until the user gives the start command.

</td></tr>
<tr><td>

A person may have their hands near the leg when the power is switched on.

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

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

</td></tr>
<tr><td>

After the stop key is pressed, the leg **must** stop within 0.5 seconds and hold its position.

</td></tr>
<tr><td>

The leg holds its position, because a leg without power collapses.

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

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

</td></tr>
<tr><td>

When the connection is lost, the leg **must** stop within 3 seconds and hold its position.

</td></tr>
<tr><td>

The stop key is not available without a connection.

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

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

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

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

</td></tr>
<tr><td>

The leg **must** refuse a command that cannot be carried out safely. It **must not** move, and it **must** state the reason.

</td></tr>
<tr><td>

An example is a point that is out of reach. The leg does not select a nearby point instead, because such a movement would be unexpected.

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

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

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

<table>
<tr><td width="1000">

### HEX.SAFE.007: Home network only

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

</td></tr>
<tr><td>

The leg **must** only be controllable over SSH on the home network, and **must not** be reachable from the internet.

</td></tr>
<tr><td>

No person outside the home network may move the leg.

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

### HEX.SAFE.008: SSH access with a key only

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.003](robot.md#hexrob003-safe-to-use-at-home)

</td></tr>
<tr><td>

SSH **must** only accept a key, and **must not** accept a password.

</td></tr>
<tr><td>

A password can be guessed. A key is a file that is stored on the device of the user.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>
