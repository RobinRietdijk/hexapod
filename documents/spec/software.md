# Software

These demands belong to every version, starting with *working leg*.

## Versions

- **SOFT-1** All software must use the latest long-term support (LTS) version. Where there is no LTS, as with Rust, it must use the
  latest stable version.
- **SOFT-2** Every version must be pinned, so a build today and a build next year use the same software.
- **SOFT-3** Updates must come in their own pull request, separate from other changes.
- **SOFT-4** The Raspberry Pi must run the 64-bit Raspberry Pi OS, starting from a fresh install.

## Code

- **SOFT-5** The simulator and the controller must be written in Rust and share the code for the leg's geometry.
- **SOFT-6** A reader must be able to understand a function by reading its code: clear names, small functions, one task each.
- **SOFT-7** Every function must have a comment that says what it does. It says why only where the reason isn't obvious.
- **SOFT-8** Comments inside functions must be rare. If code needs one to be understood, the code must be made clearer first.
- **SOFT-9** Every demand in the spec must have an automatic test, or a written check where a test isn't possible.

## Messages and logs

- **LOG-1** All messages, logs, code and documents must be in simple English.
- **LOG-2** A message about a problem must say what happened, where, and what the user can do about it. For example:
  "Femur servo: 140° asked, the maximum is 125°. The leg did not move. Choose a point closer to the leg."
- **LOG-3** Lengths must be in millimetres, angles in degrees and times in seconds, always with the unit shown.
- **LOG-4** Logs must be kept on the Raspberry Pi, with the date and time on every line.
- **LOG-5** The oldest logs must be deleted automatically, so logs never use more than 100 MB.
