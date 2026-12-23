# Hexapod

A hobby project to build a six-legged walking robot with 3D-printed legs. One leg has been designed, printed and assembled.

![One leg, standing pose](documents/docs/images/leg_standing.png)

## Documents

- [Spec](documents/spec/README.md): what the finished robot must do.
- Docs, what exists now: [the leg](documents/docs/leg.md), [assembling the leg](documents/docs/leg-assembly.md) and
  [the leg board](documents/docs/leg-board.md).
- Project: [roadmap](documents/project/roadmap.md), [history](documents/project/history.md) and [lessons](documents/project/lessons.md).

## Repository layout

```
documents/                  spec, docs and project notes
cad/leg/build_leg.py        parametric leg: builds, checks and exports every printable part
cad/tests/                  scripts for small fit-test prints
stl/leg/                    STLs of the current leg
stl/tests/                  fit-test prints
pcb/leg-board/              leg board generator, Gerbers, parts list, previews
```

STL, ZIP and PNG files are stored with Git LFS. Run `git lfs install` once before cloning.
