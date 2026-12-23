# Control

## 1. Document Overview

### 1.1 Goal of this document

This document defines how the user must be able to control the robot.

### 1.2 Document structure

- [Specs](#2-specs), topic code `CTRL`

The format of the specs is defined in [Specification](README.md).

---

## 2. Specs

| Code | Short description | Status |
|---|---|---|
| [HEX.CTRL.001](#hexctrl001-text-program-over-ssh) | Text program over SSH | 🔵 New |
| [HEX.CTRL.002](#hexctrl002-use-from-computer-and-phone) | Use from computer and phone | 🔵 New |
| [HEX.CTRL.003](#hexctrl003-stop-key) | Stop key | 🔵 New |
| [HEX.CTRL.004](#hexctrl004-list-of-commands) | List of commands | 🔵 New |
| [HEX.CTRL.005](#hexctrl005-visible-stop-key) | Visible stop key | 🔵 New |

<table>
<tr><td width="1000">

### HEX.CTRL.001: Text program over SSH

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.002](robot.md#hexrob002-controlled-by-the-user)

</td></tr>
<tr><td>

The user **must** control the robot by typing commands in a text program on the Raspberry Pi, opened over SSH.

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

### HEX.CTRL.002: Use from computer and phone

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

### HEX.CTRL.003: Stop key

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.002](robot.md#hexrob002-controlled-by-the-user), [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

One key **must** stop the robot at any moment, without pressing Enter.

</td></tr>
<tr><td>

An emergency leaves no time to type a command.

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

### HEX.CTRL.004: List of commands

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

<table>
<tr><td width="1000">

### HEX.CTRL.005: Visible stop key

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.002](robot.md#hexrob002-controlled-by-the-user), [HEX.ROB.003](robot.md#hexrob003-safe-use-at-home)

</td></tr>
<tr><td>

The program **must** always show which key is the stop key.

</td></tr>
<tr><td>

An emergency leaves no time to look up a key.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>
