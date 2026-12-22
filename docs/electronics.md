# Electronics

## Overview

```
2S LiPo ─ fuse 25-30 A ─ switch ─┬─ buck/UBEC 6 V ≥10 A ─ legs 1-3 (+6V bus, bulk cap)
                                 └─ buck/UBEC 6 V ≥10 A ─ legs 4-6 (+6V bus, bulk cap)
controller ─ I2C ─ PCA9685 #1 (legs 1-3, 9 ch) + PCA9685 #2 (legs 4-6, 9 ch)
each leg: one 6-pin cable (6V, GND, 3 signals) into the leg board in the shoulder
```

- **Servo drivers:** 2x PCA9685 in the body (16 channels each, 18 servos in total). Not one per leg.
  The two boards need different I2C addresses (solder the address jumper on one).
- **Power:** 18 MG996R can draw well over 10 A together when the robot stands up or stalls. Use two 6 V buck
  converters or UBECs of at least 10 A each, one per side, from a 2S LiPo.
- Main fuse 25-30 A and a switch close to the battery.
- 1000-2200 µF bulk capacitor on each 6 V bus.
- Common ground between servo power, the PCA9685s and the controller.
- 16 AWG for the main power wires.
- **Do not** feed servo current through the PCA9685's header pins or its screw terminal for many servos: run the 6 V bus
  separately to the legs. The PCA9685 only provides the signals.

## Leg board (one per leg)

Generator: `pcb/leg-board/leg_board.py` (writes Gerber RS-274X + Excellon, runs DRC and a connectivity check).
`verify.py` renders the Gerbers with gerbonara as an independent check. Order notes: [ORDERING.md](../pcb/leg-board/ORDERING.md).

- 30 x 20 mm, 2 layers, 1.6 mm (the card guides in the shoulder are made for 1.6).
- **J4:** Molex Mini-Fit Jr 5566-06A, 2x3 vertical, 4.2 pitch, facing the window in the back of the shoulder.
  Upper row: 6V, S1 (coxa), S2 (femur). Lower row: NC, G, S3 (tibia).
- 3 right-angle 1x3 headers for the servos, pin order GND, +6V, SIG.
- C1 330 µF 6.3 mm, optional LED D1 + R1 (0805) as power indicator.
- GND pour on the bottom, +6V bus on top.
- Body cable: Mini-Fit Jr 5557-06R receptacle with 5556 crimps.

Open points before ordering:
- Check the 5566-06A footprint against the drawing of the exact header you buy.
- The header height `MF_H` in the leg script is assumed (12.8). Measure it, the window and card guides depend on it.
- A right-angle header (5569-06A2) was suggested as more flexible. Needs its footprint drawing before it can replace the vertical one.

![Leg board top](../pcb/leg-board/previews/top.png)
