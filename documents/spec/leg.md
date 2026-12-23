# Working leg

## Document Overview

### Goal of this document

Say what one complete leg on a stand must do, moved by our own software.

### Document structure

- [Movement](#movement), topic code `LEG`
- [Control](#control), topic code `USE`
- [Simulator](#simulator), topic code `VIEW`
- [Safety](#safety), topic code `SAFE`

All specs on this page belong to the version *working leg*.

### Reading instructions

Specs for the software and its messages are on [their own page](software.md). The current design of the leg is in [its README](../../cad/leg/README.md).
The format of a spec and the meaning of each status are explained in [the spec overview](README.md).

---

## Movement

| Code | Short description | Status |
|---|---|---|
| [HEX-LEG-001](#hex-leg-001-rest-position) | Rest position | 🔵 New |
| [HEX-LEG-002](#hex-leg-002-move-the-foot-to-a-chosen-point) | Move the foot to a chosen point | 🔵 New |
| [HEX-LEG-003](#hex-leg-003-repeat-a-walking-step) | Repeat a walking step | 🔵 New |
| [HEX-LEG-004](#hex-leg-004-keep-going-for-10-minutes) | Keep going for 10 minutes | 🔵 New |
| [HEX-LEG-005](#hex-leg-005-no-pulling-on-cables) | No pulling on cables | 🔵 New |

### HEX-LEG-001: Rest position

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house)

> The leg **must** be able to go to a rest position.

A known, safe position to start from and to end in.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LEG-002: Move the foot to a chosen point

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house)

> The leg **must** be able to move its foot to a point the user chooses. The foot **must** end within 1 cm of that point.

Walking is a series of foot positions, so this is the base of every movement.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LEG-003: Repeat a walking step

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house)

> The leg **must** be able to repeat a walking step until the user stops it.

A walking step lifts the foot, moves it forward, puts it down and pushes back.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LEG-004: Keep going for 10 minutes

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house)

> The leg **must** repeat the walking step for 10 minutes without a servo failing, hitting its end stop or getting too hot.

Too hot means that you can't keep a finger on the servo, so no thermometer is needed.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-LEG-005: No pulling on cables

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-001](robot.md#hex-rob-001-walk-around-the-house), [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> A movement **must not** pull on a cable.

A cable under tension comes loose or breaks after many steps.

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
| [HEX-USE-002](#hex-use-002-works-from-computer-and-phone) | Works from computer and phone | 🔵 New |
| [HEX-USE-003](#hex-use-003-stop-key) | Stop key | 🔵 New |
| [HEX-USE-004](#hex-use-004-list-of-commands) | List of commands | 🔵 New |

### HEX-USE-001: Text program over SSH

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-002](robot.md#hex-rob-002-controlled-by-the-user)

> The user **must** control the leg by typing commands in a text program on the Raspberry Pi, opened over SSH.

SSH is a secure way to use the Raspberry Pi from another device. This keeps remote control small, because the robot becomes autonomous later.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-USE-002: Works from computer and phone

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-002](robot.md#hex-rob-002-controlled-by-the-user)

> The program **must** work from a computer, and from a phone with an SSH app.

A phone has a small screen and no real keyboard, so commands and lines must be short.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-USE-003: Stop key

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-002](robot.md#hex-rob-002-controlled-by-the-user), [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> One key **must** stop the leg at any moment, without pressing Enter. The program **must** always show which key that is.

In an emergency there is no time to type a command or look up a key.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-USE-004: List of commands

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-002](robot.md#hex-rob-002-controlled-by-the-user)

> The program **must** be able to list its commands, with an example of each.

The user doesn't have to remember commands or open a manual.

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
| [HEX-VIEW-001](#hex-view-001-show-the-leg-in-3d) | Show the leg in 3D | 🔵 New |
| [HEX-VIEW-002](#hex-view-002-try-every-movement) | Try every movement | 🔵 New |
| [HEX-VIEW-003](#hex-view-003-same-movement-as-the-real-leg) | Same movement as the real leg | 🔵 New |

### HEX-VIEW-001: Show the leg in 3D

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-004](robot.md#hex-rob-004-try-it-in-a-simulator-first)

> The simulator **must** show the leg in 3D on the user's computer.

Seeing a movement tells more than reading angles.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-VIEW-002: Try every movement

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-004](robot.md#hex-rob-004-try-it-in-a-simulator-first)

> The user **must** be able to try every movement in the simulator before the real leg does it.

It must not be possible that a movement only exists on the real leg.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-VIEW-003: Same movement as the real leg

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-004](robot.md#hex-rob-004-try-it-in-a-simulator-first)

> The simulator and the real leg **must** make the same movement for the same command.

Otherwise a test in the simulator says nothing about the real leg.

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
| [HEX-SAFE-002](#hex-safe-002-stop-quickly) | Stop quickly | 🔵 New |
| [HEX-SAFE-003](#hex-safe-003-stop-when-the-connection-is-lost) | Stop when the connection is lost | 🔵 New |
| [HEX-SAFE-004](#hex-safe-004-cut-the-servo-power-by-hand) | Cut the servo power by hand | 🔵 New |
| [HEX-SAFE-005](#hex-safe-005-refuse-unsafe-commands) | Refuse unsafe commands | 🔵 New |
| [HEX-SAFE-006](#hex-safe-006-joint-limits) | Joint limits | 🔵 New |
| [HEX-SAFE-007](#hex-safe-007-home-network-only) | Home network only | 🔵 New |
| [HEX-SAFE-008](#hex-safe-008-ssh-with-a-key-only) | SSH with a key only | 🔵 New |

### HEX-SAFE-001: No movement after power-on

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> The leg **must not** move after power-on until the user gives the start command.

Somebody may have their hands near the leg when the power comes on.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-002: Stop quickly

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> After the stop key is pressed, the leg **must** stop within 0.5 seconds and hold its position.

It holds its position because a leg without power falls down.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-003: Stop when the connection is lost

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> When the connection is lost, the leg **must** stop within 3 seconds and hold its position.

Without a connection, the user can no longer use the stop key.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-004: Cut the servo power by hand

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> There **must** be a physical way to cut the power to the servos that works without the software.

The last resort, for when the software itself hangs.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-005: Refuse unsafe commands

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> The leg **must** refuse a command it can't carry out safely. It **must not** move, and it **must** say why.

For example a point that is out of reach. The leg doesn't look for a nearby point by itself, because that would be a surprise.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-006: Joint limits

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> A command **must not** move a joint past its safe limits.

This holds for every command, also for a walking step and the rest position.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-007: Home network only

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> The leg **must** only be controllable over SSH on the home network, and **must not** be reachable from the internet.

Nobody outside the house may move the robot.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>

### HEX-SAFE-008: SSH with a key only

🔵 **New** · Revision 1 · Overarching specs: [HEX-ROB-003](robot.md#hex-rob-003-safe-to-use-at-home)

> SSH **must** only accept a key, and **must not** accept a password.

A password can be guessed. A key is a file on the user's own device.

<details>
<summary>History</summary>

| Revision | Date | Change |
|---|---|---|
| 1 | 2026-12-23 | First version |

</details>
