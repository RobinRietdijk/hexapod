# Lessons

## Document Overview

### Goal of this document

This document records rejected approaches and known risks, in order to prevent mistakes from being repeated.

### Document structure

- **Rejected approaches:** ideas that did not work or were not wanted, with the reason.
- **Points of attention:** known risks during building and modification of the robot.

### Reading instructions

The section *Rejected approaches* must be read before a design change is proposed. The section *Points of attention* must be read
before printing, assembly or wiring.

## Rejected approaches

| Approach | Reason for rejection |
|---|---|
| Snap-on covers | The snap clips broke. They were replaced with screwed covers. |
| Screwing into PLA / heat-set inserts | Not wanted. Captured nuts are used throughout. |
| Zip-tying the leg to the body | Not a reliable connection. It was replaced with the dovetail shoulder and 2 lock bolts. |
| Push-in slot along the cable duct | The thin lips broke off. The ducts were changed to closed tunnels with an open corner at the servo. |
| Cable window in the duct floor | The window weakened the duct. It was filled, because the open corner is sufficient. |
| Axle printed onto the pod, bracket with a C-shaped seat that slides on sideways (v21) | The design worked in CAD, but a separate axle is easier to print and replace. |
| Driving the joint directly on the servo spline (no horn) | The spline is too fine for FDM printing. A plain 5.75 mm bore, in which the shaft cuts its own grooves, gave the best result, but PLA creeps. |
| Slit clamp hub around the shaft | The hub cracked where the slit meets the plate. The halves must bend, but the root cannot. |
| 608 bearing with an M3 bolt and nut through the axle | Replaced with the press-fit pin, which requires no bolt. |
| F623 bearing (10x3x4, flanged) | Only one bearing version is maintained. This bearing always requires an M3 bolt as axle, because a printed 3 mm axle is too weak. |
| Two-piece clamp hub with a bolted cap | Never tested in the leg. The stock horn proved more stable and was used again. |

## Points of attention

- **Holes are printed too small.** The script adds 0.3 mm to every hole. Clearance must not be added twice.
- **A bearing pin of 7.90 mm was too loose** in the 8 mm bore of a 608. A pin of 8.15 mm fits.
- **Screws that come with the MG996R are too long** for the horn. The tip hits the servo case.
- **Servo current must not run through a PCA9685.** Its header pins and screw terminal cannot carry the current of many
  servos. The 6 V supply must be routed separately. The PCA9685 supplies the signals only.
- **All grounds must be connected:** servo supply, PCA9685 and controller.
- **Two PCA9685 boards need different I2C addresses.** The address jumper must be soldered on one of them.
