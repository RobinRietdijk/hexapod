# Hexapod

A hobby project to build a six-legged walking robot with 3D-printed legs. One leg has been designed, printed and assembled.

![One leg, standing pose](cad/leg/images/leg_standing.png)

## What exists now

- [The leg](cad/leg/README.md): design, sizes and how to build the files. [Assembly](cad/leg/assembly.md) says how to put it together.
- [The leg board](pcb/leg-board/README.md): design, files and order settings.

## Where it is going

- [Spec](documents/spec/README.md): what the finished robot must do.
- Project: [roadmap](documents/project/roadmap.md), [history](documents/project/history.md) and [lessons](documents/project/lessons.md).

## Repository layout

```
documents/                  spec and project notes
cad/leg/                    the leg: script that builds, checks and exports every printable part
cad/tests/                  scripts for small fit-test prints
stl/leg/                    STLs of the current leg
stl/tests/                  fit-test prints
pcb/leg-board/              the leg board: generator, Gerbers, parts list, previews
```

STL, ZIP and PNG files are stored with Git LFS. Run `git lfs install` once before cloning.
