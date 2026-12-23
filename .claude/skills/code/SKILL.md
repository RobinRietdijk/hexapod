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

## Tests

Every spec needs a test or a written check (`HEX.SOFT.005`).

- Write the test together with the code, and put the code of the spec in the test.
- Where a test isn't possible, such as for a servo that gets hot, do a check by hand. Write the steps and the result in the
  pull request.

## Versions

- Use the latest LTS version of all software, or the latest stable version when there is no LTS. Look the version up, don't
  trust memory.
- Pin every version, and commit the lock file.
- Update software in its own pull request, without other changes.
