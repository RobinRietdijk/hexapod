# Rust code

All Rust code of the robot, with one folder per package. Rust calls a package a crate. So far there is one:

- **[spec-annotation](spec-annotation/src/lib.rs):** the annotation `#[spec("HEX.SAFE.002")]`, which says which
  [specs](../documents/spec/README.adoc) a test proves. It changes nothing in the test, and stops the build when it is written
  wrongly.

A new package needs these lines in its own `Cargo.toml`. Without them, Clippy doesn't report missing documentation comments:

```toml
[lints]
workspace = true
```

Install Rust with [rustup](https://rustup.rs). It reads the version from `rust-toolchain.toml` and installs it by itself. Run the
checks from the main folder:

```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```
