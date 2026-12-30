---
name: specs
description: How all work in this repo follows from the specs, and how it is proven that a spec is met. Use before designing, making, changing or testing any part of the product.
---

# Work from the specs

The specs in `documents/spec/` say what the finished product must do. They apply to every kind of work, such as a design, a text, a
drawing or code.

## Before the work

- Read the specs for the topic, and the overarching specs they link to. Make only what a spec asks for.
- Name the codes of the specs in the issue, so that it is clear when the work is done.
- The work follows the specs, never the other way round. If the work doesn't meet a spec, change the work. If a spec seems wrong,
  impossible or missing, don't change it and don't work around it. Tell the owner which spec it is, why, and what fix you propose.
  Until the owner decides, continue only with work that doesn't depend on it.

## Proof

Every spec needs a test or a written check before it can be *Active*.

- Decide how to prove the spec before the work starts. A spec that can't be proven isn't clear enough: tell the owner.
- **Test:** mark it with the codes of the specs it proves, in the form that this project chose (see below). Name a spec only when the test
  fails if the product doesn't meet it.
- **Written check:** for a spec that no test can prove, or where a test isn't worth it. Somebody looks, measures or tries it, and writes the
  steps and the result in `documents/project/checks.md`, with the code of the spec in the heading. It is proof just like a test. This is also
  the way for a choice, such as a language, a material or a supplier that must be used:

  ```markdown
  ### 2.1 HEX.TECH.001: One language

  - **Steps:** listed the types of all source files, and the settings of the build.
  - **Result:** everything is in the chosen language. 2026-12-30, version v1.2.0.
  - **Again when:** a part or a build tool is added.
  ```

- When a rule can be checked by a tool, such as a linter that refuses another language, prefer that to looking again every time. Name the
  tool in the written check.
- **Overarching spec:** it needs proof too. When the specs below it cover it completely, a written check that says so is enough.
- `pnpm -C cicd check-specs` reports an active spec without proof. It can't see whether the test or check really proves the spec, so read that
  yourself. A test that is skipped or switched off proves nothing, but the check still counts it. A mark in a `.md` or `.adoc` file never counts.
- When a spec changes, or the part that a written check is about, do the check again and update its result.
- Never change or remove a test or check only to make it pass.

### How tests name specs

Tests in Rust name the specs with the annotation `#[spec(...)]`, above or below `#[test]`. To use it, add `spec-annotation` to the `dev-dependencies` of the
package. It stops the build when a code is written wrongly.

```rust
#[spec("HEX.SAFE.002", "HEX.CTRL.003")]
#[test]
fn the_robot_stops_when_the_stop_key_is_pressed() {
```

The check skips the package `spec-annotation` itself, because its tests use codes that don't exist.

This differs per project, because it depends on the language and the test tool. The chosen form is in `cicd/specs/test-marks.ts`. When that
list is empty, or a part in another language gets its first tests, agree on it with the owner before writing them:

1. Look up what the language and the test tool offer. Propose what is usual there. An annotation, attribute or marker on the test is best,
   because the test tool can then also show it or select tests with it. Otherwise use the name of the test when that is free text, such as
   `test('HEX.SEC.001: ...')`, or a comment above the test. The code must be written exactly as in the spec, so the name of a function can't hold it.
2. Show the owner one test in the proposed form, and in an alternative when there is a real choice.
3. After the owner agrees, put the text right before the code in `cicd/specs/test-marks.ts`, and the form with an example here, above these steps.

## Before the work is done

Run all checks of the repo, and put the result in the pull request. If one can't run, say so there. Then use the `docs` skill to update
the status of the specs and the other documents.
