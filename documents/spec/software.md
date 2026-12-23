# Software

## 1. Document Overview

### 1.1 Goal of this document

This document defines the requirements for the software of the robot: the simulator and the controller.

### 1.2 Document structure

- [Specs](#2-specs), topic code `SOFT`

The format of the specs is defined in [Specification](README.md).

---

## 2. Specs

| Code | Short description | Status |
|---|---|---|
| [HEX.SOFT.001](#hexsoft001-latest-lts-version) | Latest LTS version | 🔵 New |
| [HEX.SOFT.002](#hexsoft002-reproducible-builds) | Reproducible builds | 🔵 New |
| [HEX.SOFT.003](#hexsoft003-raspberry-pi-os) | Raspberry Pi OS | 🔵 New |
| [HEX.SOFT.004](#hexsoft004-rust-with-shared-geometry) | Rust with shared geometry | 🔵 New |
| [HEX.SOFT.005](#hexsoft005-verification-of-every-spec) | Verification of every spec | 🔵 New |

<table>
<tr><td width="1000">

### HEX.SOFT.001: Latest LTS version

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

All software **must** use the latest long-term support (LTS) version. Where there is no LTS, it **must** use the latest stable version.

</td></tr>
<tr><td>

LTS versions receive fixes for a long period. Rust, for example, has no LTS version: only the newest stable version receives fixes.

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

### HEX.SOFT.002: Reproducible builds

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

The same source code **must** always be built with the same versions of all external software.

</td></tr>
<tr><td>

A version that worked before can then be built again with the same result.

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

### HEX.SOFT.003: Raspberry Pi OS

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

The Raspberry Pi **must** run the 64-bit version of Raspberry Pi OS.

</td></tr>
<tr><td>

Raspberry Pi OS is the official operating system of the Raspberry Pi.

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

### HEX.SOFT.004: Rust with shared geometry

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software), [HEX.ROB.005](robot.md#hexrob005-simulation-before-execution)

</td></tr>
<tr><td>

The simulator and the controller **must** be written in Rust and share the code for the leg's geometry.

</td></tr>
<tr><td>

Shared code prevents differences between the two. The use of Rust is a decision of the project.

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

### HEX.SOFT.005: Verification of every spec

🔵 **New** · Revision 2026-12-23 · Overarching specs: [HEX.ROB.006](robot.md#hexrob006-maintainable-software)

</td></tr>
<tr><td>

Every spec **must** have an automatic test, or a written check where a test is not possible.

</td></tr>
<tr><td>

The test or check proves that the spec is met, and refers to the code of the spec.

<details>
<summary>History</summary>

| Revision | Change |
|---|---|
| 2026-12-23 | First version |

</details>

</td></tr>
</table>
