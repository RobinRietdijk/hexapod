# Hexapod

A six-legged walking robot with 3D-printed legs, 18 MG996R servos (3 per leg) and a slot-in leg module per leg.

![One leg, standing pose](docs/images/leg_standing.png)

## Status

| Part | State |
|---|---|
| Leg CAD (parametric, Blender/bpy) | v26: printed and assembled, works. Open points in [the issues](https://github.com/RobinRietdijk/hexapod/issues). |
| Leg board (PCB, Gerbers for PCBWay) | v2: designed, DRC clean, not ordered yet |
| Body | not started (6 dovetail slots, 2x PCA9685, power, battery) |
| Simulator | not started, see [sim/](sim/) |
| Controller | not started, see [controller/](controller/) |

## Repository layout

```
cad/leg/build_leg.py        parametric leg: builds, checks and exports every printable part
cad/tests/                  scripts for small fit-test prints
stl/leg/608-press/          current STLs: 608 bearing, press-fit axle pin (no idler bolt)
stl/leg/608-bolt/           same, with an M3 bolt + nut through the axle
stl/leg/f623-bolt/          F623 bearing variant (planned for the final version)
stl/tests/                  fit-test prints
pcb/leg-board/              leg board generator, Gerbers, BOM, ordering notes, previews
docs/                       design notes, electronics, assembly, images
sim/  controller/           placeholders for the simulator and the controller code
```

STL, ZIP and PNG files are stored with Git LFS. Run `git lfs install` once before cloning.

## Rebuilding the STLs

```bash
pip install bpy          # Blender as a Python module (tested with 5.3)
BEARING=608  AXLE=press python3 cad/leg/build_leg.py out/608-press --no-render
BEARING=608  AXLE=bolt  python3 cad/leg/build_leg.py out/608-bolt  --no-render
BEARING=F623            python3 cad/leg/build_leg.py out/f623-bolt --no-render
```

Each run writes the STLs and a `check.txt` with: non-manifold edge count per part, print sizes,
free range of every joint (clearance sweep), parts touching at rest, and the cable lengths.
Leave out `--no-render` to also render the leg in Cycles (slow on CPU).

## Docs

- [Project definition](docs/project.md): the goal, the first and next version, the limits and the biggest risks.
- [Design notes](docs/design-notes.md): measured servo data, tolerances, what each part does, and what we tried that did not work.
- [Electronics](docs/electronics.md): power, PCA9685s, leg board, connectors.
- [Assembly](docs/assembly.md): print settings and assembly order of one leg.
- [Changelog](CHANGELOG.md): the design history from v1 to v26.
