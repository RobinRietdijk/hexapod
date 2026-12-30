---
name: code
description: How code is written, named, commented and tested in this repo, in any language. Use before writing, changing or reviewing any code or script, adding or updating a dependency, or choosing a software version.
---

# Code in this repo

The owner wants to understand the code by reading it, and is learning Rust. Readable code matters more than clever or short code.

Which code is needed, and how it is proven, follows from the specs: use the `specs` skill first.

## Readable code

- Write small functions that do one thing. Someone who reads a function must understand it without comments.
- Write names, comments and messages in simple English.
- Give every function a documentation comment, as described below.
- Keep comments inside functions rare. When code needs one to be understood, first try to make the code clearer.

## Names

A name says what the value is or what the function does. A call or signature must be clear without reading the body.

- Give values that belong together matching names: `oldText` and `newText`, not `old` and `text`.
- Avoid vague names such as `text`, `data` or `value` when a more precise one exists.
- Avoid abbreviations, unless everyone knows them.
- Put the unit in the name when the type doesn't show it.

Before the work is done, read every name again as someone who doesn't know the code. Rename every name that isn't clear right away.

## Documentation comments

Every function has one, also a private function. Classes, types and modules get one too. Use the usual form of the language.

- Start with one sentence that says what the function does. Say why only when the reason isn't obvious.
- Say what the types don't show, such as units and limits. Don't repeat the types.
- Say which errors it can give.
- Add an example when the use isn't obvious.

## Style

Code follows the official style of its language, with no rules of our own. A formatter formats it, and the linter must give no warnings.
Fix the cause of a warning. Silence one only when the linter is wrong, for that one line, with the reason next to it.

## Tests

Write the test together with the code.

- **Unit tests** cover one function or a small piece of logic. Include the limits and wrong input.
- **Integration tests** cover a whole scenario, from input to result, with the parts working together. They use a simulation or test data,
  never the real devices, accounts or data of a user.
- **One thing per test:** a test covers one functionality, preferably with one check. Its name says which, so that a failure shows what is wrong.
- **Structure:** keep the start of a program small and put the logic where tests can reach it.
- **Bugs:** first write a test that fails because of the bug, then fix the bug.

## Rust

The software of the robot is in Rust, with one package per folder in `crates/`. It follows the official Rust style: `rustfmt` formats it, and Clippy must
give no warnings.

- A documentation comment is a `///` comment, or `//!` for a module. Structs, enums and their fields get one too. Follow the rustdoc conventions:
  - Add `# Errors` when the function returns a `Result`, and `# Panics` when it can panic.
  - Add `# Examples` when the use isn't obvious. `cargo test` runs the examples as tests.

  ```rust
  /// Returns the average of the given values.
  ///
  /// All values must have the same unit. The result has that unit too.
  ///
  /// # Errors
  ///
  /// Returns [`NoValues`] when the list is empty.
  fn average(values: &[f64]) -> Result<f64, NoValues> {
  ```

- Unit tests are in the same file as the code. Integration tests are in the `tests/` folder of the package, and use simulated hardware.
- Keep `main.rs` small and put the logic in a library, so that tests can reach it.
- Run all checks before the work is done. The pipeline runs the same ones on every pull request that changes Rust code:

  ```bash
  cargo fmt --all --check
  cargo clippy --workspace --all-targets -- -D warnings
  cargo test --workspace
  ```

## Python and TypeScript

- The CAD and board scripts are in Python. Every function there has a docstring.
- All other scripts are in TypeScript. Use pnpm for them, never npm.

## Versions

- Use the latest LTS version of all software, or the latest stable version when there is no LTS. Look the version up, don't
  trust memory.
- Pin every version, and commit the lock file.
- Update software in its own pull request, without other changes. Renovate opens them for the versions it finds. How that works, and
  what it leaves out, is in [`cicd/README.md`](../../../cicd/README.md#update-the-versions). Add a version that it can't find to `renovate.json5`.
