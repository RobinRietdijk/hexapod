# Hexapod

A hobby project to build a six-legged walking robot with 3D-printed legs. One leg has been designed, printed and assembled.

![One leg, standing pose](cad/leg/images/leg_standing.png)

## What exists now

- [The leg](cad/leg/README.md): design, sizes and how to build the files. [Assembly](cad/leg/assembly.md) says how to put it together.
- [The leg board](pcb/leg-board/README.md): design, files and order settings.
- [The Rust code](crates/README.md): so far only a small package for the tests.

## Where to find what

- Spec: what the finished robot must do, as a [PDF](https://github.com/RobinRietdijk/hexapod/releases/download/spec-latest/specification.pdf) or a
  [web page](https://github.com/RobinRietdijk/hexapod/releases/download/spec-latest/specification.html).
  Download the web page and open it in a browser. The [source text](documents/spec/README.adoc) is in `documents/spec/`.
- Project: [roadmap](documents/project/roadmap.md), [history](documents/project/history.md), [lessons](documents/project/lessons.md) and
  [written checks](documents/project/checks.md).

## Repository layout

```
cad/leg/                    the leg: script that builds, checks and exports every printable part
cad/tests/                  scripts for small fit-test prints
stl/leg/                    STLs of the current leg
stl/tests/                  fit-test prints
pcb/leg-board/              the leg board: generator, Gerbers, parts list, previews
crates/                     the Rust code of the robot
Cargo.*, rust-*.toml        the packages, checks and versions of the Rust code
.claude/skills/             how Claude works in this repo: specs, docs, git, code, claude-reviews and update-from-baseline
.baseline.json              the version of the baseline that this repo has, for the skill update-from-baseline
.claude/settings.json       turns on the hook that stops a push to main
.github/                    the templates for issues and pull requests
.github/workflows/          the pipeline: pipeline.yml starts everything, pipeline-validate.yml has the checks
cicd/                       the scripts that check the specs, with their commands and versions
cicd/LICENSE-baseline       the license of the parts that come from the baseline, not of this project
cicd/hooks/                 the hook itself, and what it doesn't stop
cicd/reviews/               the reviews by Claude on pull requests, which are optional
cicd/spec-document/         script and styles that make the web page and the PDF
documents/project/          roadmap, history, lessons and written checks
documents/spec/             the source text of the spec
.gitattributes              the types of files that go to Git LFS
renovate.json5              when Renovate proposes updates of the versions
```

Large and binary files, such as STL, ZIP and PNG, are stored with Git LFS. Run `git lfs install` once before cloning.
