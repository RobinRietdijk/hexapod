# Security

## 1. Document Overview

### 1.1 Goal of this document

This document defines how the robot must be protected against access by unauthorised people.

### 1.2 Document structure

- [Specs](#2-specs), topic code `SEC`

The format of the specs is defined in [Specification](README.md).

---

## 2. Specs

| Code | Short description | Status |
|---|---|---|
| [HEX.SEC.001](#hexsec001-home-network-only) | Home network only | 🔵 New |
| [HEX.SEC.002](#hexsec002-ssh-access-with-a-key-only) | SSH access with a key only | 🔵 New |

<table>
<tr><td width="1000">

### HEX.SEC.001: Home network only

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.004](robot.md#hexrob004-protection-against-unauthorised-access)

</td></tr>
<tr><td>

The robot **must** only be controllable over SSH on the home network, and **must not** be reachable from the internet.

</td></tr>
<tr><td>

No person outside the home network may move the robot.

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

### HEX.SEC.002: SSH access with a key only

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.004](robot.md#hexrob004-protection-against-unauthorised-access)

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
