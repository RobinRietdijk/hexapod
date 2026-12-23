# History

## Document Overview

### Goal of this document

This document records the development of each part up to its current version.

### Document structure

Each part has its own section, with the oldest version first. Each entry states what changed in that version.

### Reading instructions

This document shows when a change was made. The reasons for rejecting an approach are recorded in [lessons](lessons.md). The
current state of a part is described in its own README. The versions of the leg correspond to those of `build_leg.py`. The
grouping of v1-v19 is approximate.

## Leg

- **v1-v4** First leg, for the MG995: clean industrial style, then slimmer and longer (reference: a chrome spider robot).
  Outer leg made considerably longer than the inner leg. Two-sided joints.
- **v5-v9** Modern and modular: mini Picatinny-style rail, swappable feet and links, angled tibia (one piece with an elbow,
  not a curve), armour plates, tactical look, no rounded shapes. Femur made one solid bulky piece.
- **v10-v13** Switched to the MG996R with measured dimensions. All holes +0.3 mm. Printed pins for the armour plates.
  Strain relief room for the servo cable. Servo flipped so the shaft is at the outer end of each pod.
- **v14-v16** Connector-sized cable ducts (7.7 x 2.7 connector). Slot-in shoulder module with dovetails and 2 lock bolts.
  Screwed covers instead of snap-fits. Servo tabs bolted with M3 + captured nuts.
- **v17-v19** 608 bearings on the idler side of each joint (F623 variant kept). Leg board in the shoulder with the Mini-Fit header
  facing a window in the back wall.
- **v20** Cable exit corrected: short end on the shaft side, low (centre about 7 above the case bottom).
- **v21** Experiment: axle printed onto the pod, bracket with a C-shaped seat. Rejected.
- **v22** 608 press-fit axle pin (no idler bolt), `AXLE=bolt` alternative. Nut pockets for 2.5 mm nuts, deeper idler nut pocket.
- **v23** Experiments with opening the cable corner. Reverted.
- **v24** Cable duct ends where the drop channel starts (open corner), duct floor window filled.
- **v25** Servo height to the top of the horn measured: 46.7. Brackets 2.7 wider.
- **v26** 608 axle sleeve 8.15 (was 7.90, too loose).

## Leg board

- **v1** JST-XH connector.
- **v2** Molex Mini-Fit Jr 5566-06A on the board, facing the shoulder window. No design rule errors. Gerbers verified with gerbonara.
