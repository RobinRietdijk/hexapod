---
name: code
description: How code is written, commented, tested and kept up to date in this repo. Use before writing, changing or reviewing any code or script, adding or updating a dependency, or choosing a software version.
---

# Code in this repo

The owner wants to understand the code by reading it, and is learning Rust. Readable code matters more than clever or short code.

## Before writing

Read the specs for the topic in `documents/spec/`. Build only what a spec asks for.

The code follows the specs, never the other way round. If the code doesn't meet a spec, change the code. If a spec seems
wrong, impossible or missing, don't change it and don't work around it. Tell the owner which spec it is, why, and what fix you
propose. Until the owner decides, continue only with work that doesn't depend on it.

## Readable code

- Use clear names and small functions that do one thing. Someone who reads a function must understand it without comments.
- Write names, comments and messages in simple English.
- Give every function a comment that says what it does. Say why only when the reason isn't obvious.
- Keep comments inside functions rare. When code needs one to be understood, first try to make the code clearer.

## Style

Rust code follows the official Rust style, with no rules of our own. `rustfmt` formats it, and Clippy must give no warnings.
Fix the cause of a warning. Silence one only when Clippy is wrong, for that one line, with the reason next to it.

## Tests

Every spec needs a test or a written check (`HEX.SOFT.005`). Write the test together with the code, and put the code of the
spec in the test.

- **Unit tests** cover logic, such as joint angles. Include the limits and wrong input. They are in the same file as the code.
- **Integration tests** cover a whole scenario, such as a command that moves the leg. They are in the `tests/` folder and use a
  simulated leg, never real servos.
- **Structure:** keep `main.rs` small and put the logic in a library, so tests can reach it.
- **Bugs:** first write a test that fails because of the bug, then fix the bug.
- **By hand:** where a test isn't possible, such as for a servo that gets hot, do a written check. Write the steps and the
  result in the pull request.

Never change or remove a test only to make it pass.

## Before the work is done

Run all checks, and put the result in the pull request:

```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

Work is only done when all three pass. If one can't run, say so in the pull request.

## Versions

- Use the latest LTS version of all software, or the latest stable version when there is no LTS. Look the version up, don't
  trust memory.
- Pin every version, and commit the lock file.
- Update software in its own pull request, without other changes.
