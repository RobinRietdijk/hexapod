# Electronics

## Servo drivers and power

- PCA9685 boards drive the servos over I2C. One board has 16 channels, enough for one leg. Six legs need two boards, with
  different I2C addresses (solder the address jumper on one).
- **Do not** feed the current of many servos through the PCA9685's header pins or screw terminal. Run the 6 V supply
  separately to the legs. The PCA9685 only provides the signals.
- Connect the grounds of the servo supply, the PCA9685 and the controller together.
- How the whole robot is powered is not decided yet, see [issue 10](https://github.com/RobinRietdijk/hexapod/issues/10).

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
- The checks in [ORDERING.md](../pcb/leg-board/ORDERING.md).
- The header height `MF_H` in the leg script is assumed (12.8). Measure it, the window and card guides depend on it.
- A right-angle header (5569-06A2) was suggested as more flexible. Needs its footprint drawing before it can replace the vertical one.

![Leg board top](../pcb/leg-board/previews/top.png)
