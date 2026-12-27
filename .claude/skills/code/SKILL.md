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

Every function has one, also a private function. In Rust this is a `///` comment. In Python it is a
docstring. Structs, enums and modules get one too (`//!` for a module).

Follow the rustdoc conventions:

- Start with one sentence that says what the function does. Say why only when the reason isn't obvious.
- Say what the types don't show, such as units and limits. Don't repeat the types.
- Add `# Errors` when it returns a `Result`, and `# Panics` when it can panic.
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

## Style

Rust code follows the official Rust style, with no rules of our own. `rustfmt` formats it, and Clippy must give no warnings.
Fix the cause of a warning. Silence one only when Clippy is wrong, for that one line, with the reason next to it.

## Tests

Every spec needs a test or a written check (`HEX.SOFT.005`). Write the test together with the code, and name the
specs it proves above it:

```rust
#[spec("HEX.SAFE.002", "HEX.CTRL.003")]
#[test]
fn the_robot_stops_when_the_stop_key_is_pressed() {
```

Name a spec only when the test fails if the robot doesn't meet it. A test that proves no spec has no annotation. To use the
annotation, add `spec-annotation` to the `dev-dependencies` of the package.

- **Unit tests** cover one function or a small piece of logic. Include the limits and wrong input. They are in the same file as the code.
- **Integration tests** cover a whole scenario, from input to result, with the parts working together. They are in the `tests/`
  folder and use simulated hardware, never the real hardware.
- **Structure:** keep `main.rs` small and put the logic in a library, so tests can reach it.
- **Bugs:** first write a test that fails because of the bug, then fix the bug.
- **By hand:** where an automatic test isn't possible, do a written check. Write the steps and the result in the pull
  request.

Never change or remove a test only to make it pass.

## Before the work is done

Run all checks, and put the result in the pull request:

```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

GitHub runs the same checks on every pull request that changes Rust code. Work is only done when all three pass. If one can't run, say so in the pull request.

## Versions

- Use the latest LTS version of all software, or the latest stable version when there is no LTS. Look the version up, don't
  trust memory.
- Pin every version, and commit the lock file.
- Use pnpm for TypeScript, never npm. All packages share the lock file in the main folder.
- Update software in its own pull request, without other changes.
