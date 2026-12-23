# Lessons

## Document Overview

### Goal of this document

Keep us from making the same mistake twice.

### Document structure

- **Tried and dropped:** ideas that didn't work or weren't wanted, and why.
- **Look out for:** things that can go wrong while building or changing the robot.

### Reading instructions

Read *Tried and dropped* before proposing a design change, and *Look out for* before building, printing or wiring.

## Tried and dropped

| Idea | Why it was dropped |
|---|---|
| Snap-on covers | Snap clips broke. Replaced with screwed covers. |
| Screwing into PLA / heat-set inserts | Not wanted. Captured nuts everywhere. |
| Zip-tying the leg to the body | Not a real connection. Replaced with the dovetail shoulder + 2 lock bolts. |
| Push-in slot along the cable duct | Thin lips broke off. Ducts are now closed tunnels with an open corner at the servo. |
| Cable window in the duct floor | Weakened the duct. Filled; the open corner does the job. |
| Axle printed onto the pod, bracket with a C-shaped seat that slides on sideways (v21) | Worked in CAD, but a separate axle is easier to print and replace. |
| Driving the joint directly on the servo spline (no horn) | A printed spline is too fine for FDM. A plain 5.75 bore that the shaft cuts its own grooves into worked best, but PLA creeps. |
| Slit clamp hub around the shaft | Cracked where the slit meets the plate (the halves must bend, the root can't). |
| 608 bearing with an M3 bolt and nut through the axle | Replaced by the press-fit pin, which needs no bolt. |
| F623 bearing (10x3x4, flanged) | Only one version is kept. It always needs an M3 bolt as axle, because a printed 3 mm axle is too weak. |
| Two-piece clamp hub with a bolted cap | Never tested in the leg. The stock horn turned out more stable, so we went back to it. |

## Look out for

- **Holes print too small.** The script adds 0.3 mm to every hole. Don't add clearance twice.
- **A bearing pin of 7.90 mm was too loose** in the 8 mm bore of a 608. 8.15 fits.
- **Screws that come with the MG996R are too long** for the horn. The tip hits the servo case.
- **Servo current must not run through a PCA9685.** Its header pins and screw terminal can't take the current of many
  servos. Run the 6 V supply separately. The PCA9685 only gives the signals.
- **All grounds must be connected:** servo supply, PCA9685 and controller.
- **Two PCA9685 boards need different I2C addresses.** Solder the address jumper on one.
