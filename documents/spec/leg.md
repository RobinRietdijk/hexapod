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
| [HEX-LEG-001](#hex-leg-001-rest-position) | Rest position | 🔵 New |
| [HEX-LEG-002](#hex-leg-002-move-the-foot-to-a-chosen-point) | Move the foot to a chosen point | 🔵 New |
| [HEX-LEG-003](#hex-leg-003-repeat-a-walking-step) | Repeat a walking step | 🔵 New |
| [HEX-LEG-004](#hex-leg-004-endurance-of-10-minutes) | Endurance of 10 minutes | 🔵 New |
| [HEX-LEG-005](#hex-leg-005-no-tension-on-cables) | No tension on cables | 🔵 New |

### HEX-LEG-001: Rest position

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house)

> The leg **must** be able to go to a rest position.

The rest position is a known and safe position in which every movement can start and end.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LEG-002: Move the foot to a chosen point

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house)

> The leg **must** be able to move its foot to a point the user chooses. The foot **must** end within 1 cm of that point.

Walking consists of a series of foot positions. This spec is therefore the basis of every movement.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LEG-003: Repeat a walking step

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house)

> The leg **must** be able to repeat a walking step until the user stops it.

In a walking step, the foot is lifted, moved forward, lowered and pushed back.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LEG-004: Endurance of 10 minutes

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house)

> The leg **must** repeat the walking step for 10 minutes without a servo failing, hitting its end stop or getting too hot.

A servo is too hot when a finger cannot be kept on it. A thermometer is therefore not required.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LEG-005: No tension on cables

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house), [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> A movement **must not** pull on a cable.

A cable under tension can come loose or break after many steps.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

---

## Control

| Code | Short description | Status |
|---|---|---|
| [HEX-USE-001](#hex-use-001-text-program-over-ssh) | Text program over SSH | 🔵 New |
| [HEX-USE-002](#hex-use-002-use-from-computer-and-phone) | Use from computer and phone | 🔵 New |
| [HEX-USE-003](#hex-use-003-stop-key) | Stop key | 🔵 New |
| [HEX-USE-004](#hex-use-004-list-of-commands) | List of commands | 🔵 New |

### HEX-USE-001: Text program over SSH

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-002](robot.md#hex-rob-002-controlled-by-the-user)

> The user **must** control the leg by typing commands in a text program on the Raspberry Pi, opened over SSH.

SSH provides secure access to the Raspberry Pi from another device. Remote control is kept limited, because autonomous behaviour is planned for a later version.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-USE-002: Use from computer and phone

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-002](robot.md#hex-rob-002-controlled-by-the-user)

> The program **must** work from a computer, and from a phone with an SSH app.

A phone has a small screen and no physical keyboard. Commands and lines of text are therefore kept short.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-USE-003: Stop key

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-002](robot.md#hex-rob-002-controlled-by-the-user), [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> One key **must** stop the leg at any moment, without pressing Enter. The program **must** always show which key that is.

An emergency leaves no time to type a command or look up a key.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-USE-004: List of commands

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-002](robot.md#hex-rob-002-controlled-by-the-user)

> The program **must** be able to list its commands, with an example of each.

The user does not need to memorise commands or consult a manual.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

---

## Simulator

| Code | Short description | Status |
|---|---|---|
| [HEX-VIEW-001](#hex-view-001-3d-view-of-the-leg) | 3D view of the leg | 🔵 New |
| [HEX-VIEW-002](#hex-view-002-simulation-of-every-movement) | Simulation of every movement | 🔵 New |
| [HEX-VIEW-003](#hex-view-003-same-movement-as-the-real-leg) | Same movement as the real leg | 🔵 New |

### HEX-VIEW-001: 3D view of the leg

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-004](robot.md#hex-rob-004-simulation-before-execution)

> The simulator **must** show the leg in 3D on the user's computer.

A movement is easier to assess visually than from a list of angles.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-VIEW-002: Simulation of every movement

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-004](robot.md#hex-rob-004-simulation-before-execution)

> The user **must** be able to try every movement in the simulator before the real leg does it.

No movement may exist on the real leg only.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-VIEW-003: Same movement as the real leg

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-004](robot.md#hex-rob-004-simulation-before-execution)

> The simulator and the real leg **must** make the same movement for the same command.

A test in the simulator is only meaningful when the real leg behaves in the same way.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

---

## Safety

| Code | Short description | Status |
|---|---|---|
| [HEX-SAFE-001](#hex-safe-001-no-movement-after-power-on) | No movement after power-on | 🔵 New |
| [HEX-SAFE-002](#hex-safe-002-stop-time) | Stop time | 🔵 New |
| [HEX-SAFE-003](#hex-safe-003-stop-when-the-connection-is-lost) | Stop when the connection is lost | 🔵 New |
| [HEX-SAFE-004](#hex-safe-004-manual-cut-off-of-servo-power) | Manual cut-off of servo power | 🔵 New |
| [HEX-SAFE-005](#hex-safe-005-refusal-of-unsafe-commands) | Refusal of unsafe commands | 🔵 New |
| [HEX-SAFE-006](#hex-safe-006-joint-limits) | Joint limits | 🔵 New |
| [HEX-SAFE-007](#hex-safe-007-home-network-only) | Home network only | 🔵 New |
| [HEX-SAFE-008](#hex-safe-008-ssh-access-with-a-key-only) | SSH access with a key only | 🔵 New |

### HEX-SAFE-001: No movement after power-on

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> The leg **must not** move after power-on until the user gives the start command.

A person may have their hands near the leg when the power is switched on.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-002: Stop time

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> After the stop key is pressed, the leg **must** stop within 0.5 seconds and hold its position.

The leg holds its position, because a leg without power collapses.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-003: Stop when the connection is lost

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> When the connection is lost, the leg **must** stop within 3 seconds and hold its position.

The stop key is not available without a connection.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-004: Manual cut-off of servo power

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> There **must** be a physical means of cutting the power to the servos that works independently of the software.

This is the last resort when the software no longer responds.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-005: Refusal of unsafe commands

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> The leg **must** refuse a command that cannot be carried out safely. It **must not** move, and it **must** state the reason.

An example is a point that is out of reach. The leg does not select a nearby point instead, because such a movement would be unexpected.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-006: Joint limits

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> A command **must not** move a joint past its safe limits.

This applies to every command, including the walking step and the rest position.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-007: Home network only

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> The leg **must** only be controllable over SSH on the home network, and **must not** be reachable from the internet.

No person outside the home network may move the leg.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-008: SSH access with a key only

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> SSH **must** only accept a key, and **must not** accept a password.

A password can be guessed. A key is a file that is stored on the device of the user.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>
