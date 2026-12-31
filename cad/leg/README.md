# The leg

How the current leg (v26) is designed. It is built by `build_leg.py`. Numbers in mm unless stated.

![One leg, standing pose](images/leg_standing.png)

- To put a printed leg together, see [assembly](assembly.md).
- The STLs are in [stl/leg](../../stl/leg/).
- The board in the shoulder has [its own page](../../pcb/leg-board/README.md).

## MG996R, measured

| What | Value | Where in `build_leg.py` |
|---|---|---|
| Case | 40.6 x 20.2 | `SV_X0/SV_X1`, `SV_HW` |
| Underside of mounting tabs above case bottom | 28.7 | tab/frame height |
| Tab holes | Ø4.5, 10 apart across the width (5.5 edge to edge) | `FL_HOLES` |
| Output shaft from nearest short end | about 10 | `SV_X1` |
| Case bottom to top of the horn | 46.7 | `HORN_TOP` |
| Horn bolt holes | 7 from the axis, 4 holes at 90° | `HORN_HOLE_R` |
| Cable exit | short end on the shaft side, low: centre about 7 above the case bottom | `RELIEF_ZC` |
| Cable strain relief | 5.5 wide, sticks out 5 | `CABLE_SLOT_HW`, `CABLE_STICK` |
| Strain relief height | 4.5 (assumed, not measured) | `RELIEF_H` |
| Servo connector | 7.7 x 2.7, must pass through every cable duct | `CONNECTOR_W/H` |
| Output spline | 25 teeth | |

Orientation used everywhere: shaft on top, cable at the bottom.

## Printing tolerances

- Every hole is printed **+0.3 mm on diameter** (`HOLE_COMP`).
- M3 nuts: 5.5 across flats, **2.5 thick (measured)**. Nut pockets are 5.8 AF and 2.8 deep.
- No screwing into PLA and no heat-set inserts. Everything is M3 bolt + captured nut.
- No snap-fits. Covers are screwed on.
- Pins (armour plate pins) are full printed pins with a head, pressed in. The head is hexagonal, and the pin and its hole are round.
- 608 axle sleeve: 8.15 on a nominal 8.00 bore (`AXLE_FIT=0.15`).
  `stl/tests/bearing_fit_test_608.stl` has pins from 8.00 to 8.30 to find the best value for a printer.

## Joints

- **Two-sided joints.** Each joint is a U-bracket: one side bolts to the servo horn, the other side sits on a bearing
  on the opposite side of the servo pod. The servo then only drives the joint and does not carry the leg on its shaft alone.
- **Servo flipped in its pod** so the shaft is at the outer end of each pod. That keeps the pods shorter.
- **Bearings:** 608 (22x8x7).
- **608 axle:** a separate printed axle pin. Flange on the outside, 8.15 sleeve through the inner ring and 1.5 into a
  counterbore in the pod, then a D-shaped 5 mm shank pressed into the pod (the flat stops it turning).
  The hole goes through to the servo pocket so you can push the pin out. Print it standing on its flange, 100 % infill.
- **Horn attachment:** the bracket bolts to the stock horn, 4 bolts at 7 from the axis. The screws that come
  with the servo are too long for this.
- **Mechanical free range** (clearance sweep in the script): coxa -110..110°, femur -115..125°, tibia -135..120°.
  The servo's own travel is smaller than this, so the servo is the limit.

## Segments

- Coxa 77.5 and femur 95, from joint to joint (`COXA_LEN`, `FEMUR_LEN`).
- Tibia, in a straight line from the joint to the end of the foot: 265 with the spike, 267 with the TPU cap on it, and 234 with the pad.
  The script has no parameter for this. It follows from the shape of the link and the foot. The tibia bends down: with the joint at 0°,
  the tip of the spike is 260 out from the joint and 50 below it.
- Femur ("inner leg") is one solid, bulky piece.
- Tibia ("outer leg") is one piece with a 16° elbow and a slight curve, a mini Picatinny-style rail on top,
  bolt-on armour plates on the sides (held by printed press-fit pins) and swappable feet: spike, pad, and a TPU tip cap.
- Style: tactical and angled, no rounded shapes.

## Shoulder module (leg to body)

- The whole leg is a slot-in module. The shoulder holds the coxa servo and the leg board. It slides into a slot on
  dovetails (0.3 clearance) and is locked with 2 M3 bolts.
- One cable per leg: the leg board's Mini-Fit Jr header faces a window in the back wall of the shoulder,
  so the body cable plugs straight in. No wire hangs out of the leg.

  ![Connector window in the shoulder](images/shoulder_connector_window.png)

- `body_slot_test.stl` is a loose slot to test the fit.

## Cable routing

- Each servo cable leaves its servo at the shaft end, goes down a drop channel at the corner of the pod, comes out at an
  open corner and goes back into a closed duct (tunnel) along the segment towards the body.
- The ducts are closed tunnels with a 1.6 floor, 8.6 x 5.4 inside, so the connector fits through.
- At each joint the cable leaves the duct and hangs in a free loop of about 30 mm.
- Cable lengths from servo to the body side, including the loops: femur servo about 214, tibia servo about 345.
  The stock lead is too short for the tibia servo.

![Cable corner](images/cable_corner.png)

![Cables along the leg](images/leg_wiring.png)

## Building the files

Run this from the main folder of the repository:

```bash
pip install -r cad/requirements.txt   # Blender as a Python module. This version needs Python 3.13
python3 cad/leg/build_leg.py out --no-render
```

It writes the STLs and a `check.txt` with: non-manifold edge count per part, print sizes, free range of every joint
(clearance sweep), parts touching at rest, and the cable lengths. Leave out `--no-render` to also render the leg in Cycles
(slow on CPU).

`cad/tests/bearing_fit_test.py` makes the STL with the test pins for the bearing, in the folder where it is started.
