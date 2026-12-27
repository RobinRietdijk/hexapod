# Hexapod

A hobby project to build a six-legged walking robot with 3D-printed legs. One leg has been designed, printed and assembled.

![One leg, standing pose](cad/leg/images/leg_standing.png)

## What exists now

- [The leg](cad/leg/README.md): design, sizes and how to build the files. [Assembly](cad/leg/assembly.md) says how to put it together.
- [The leg board](pcb/leg-board/README.md): design, files and order settings.
- [The Rust code](crates/README.md): so far only a small package for the tests.

## Where it is going

- Spec: what the finished robot must do, as a [PDF](https://github.com/RobinRietdijk/hexapod/releases/download/spec-latest/specification.pdf) or a
  [web page](https://github.com/RobinRietdijk/hexapod/releases/download/spec-latest/specification.html).
  Download the web page and open it in a browser. The [source text](documents/spec/README.adoc) is in `documents/spec/`.
- Project: [roadmap](documents/project/roadmap.md), [history](documents/project/history.md) and [lessons](documents/project/lessons.md).

## Repository layout

```
documents/project/          roadmap, history and lessons
documents/spec/             the source text of the spec
documents/spec/build/       script and styles that make the web page and the PDF
cad/leg/                    the leg: script that builds, checks and exports every printable part
cad/tests/                  scripts for small fit-test prints
stl/leg/                    STLs of the current leg
stl/tests/                  fit-test prints
pcb/leg-board/              the leg board: generator, Gerbers, parts list, previews
crates/                     the Rust code of the robot
cicd/                       scripts that check pull requests
package.json, pnpm-*.yaml   the commands and versions of the TypeScript scripts
Cargo.*, rust-*.toml        the packages, checks and versions of the Rust code
.github/workflows/          the pipeline: pipeline.yml starts everything, rules.yml says what runs when
```

STL, ZIP and PNG files are stored with Git LFS. Run `git lfs install` once before cloning.
