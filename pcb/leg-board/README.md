# The leg board

A small board in the shoulder of the leg (v2). One 6-pin cable brings power and the three servo signals, and the three
servos plug into the board. The design is finished, but no board has been made.

## Design

- 30 x 20 mm, 2 layers, 1.6 mm (the card guides in the shoulder are made for 1.6).
- **J4:** Molex Mini-Fit Jr 5566-06A, 2x3 vertical, 4.2 pitch, facing the window in the back of the shoulder.
  Upper row: 6V, S1 (coxa), S2 (femur). Lower row: NC (spare), G (ground), S3 (tibia). The positions are labelled on the back.
- **J1 to J3:** right-angle 1x3 headers for the servos, pin order GND, +6V, SIG.
- **C1:** 330 µF 10 V electrolytic, 6.3 mm, 2.5 mm pitch.
- **D1 and R1:** optional LED and 1k resistor (0805) as power indicator.
- GND pour on the bottom, +6V bus on top.
- **Body cable:** Mini-Fit Jr 5557-06R receptacle with 5556 female crimps, wired to the same positions.

The leg script assumes a header height of 12.8 mm (`MF_H`). The board size and header position are in both
`pcb/leg-board/leg_board.py` and `cad/leg/build_leg.py`, and must match.

![Leg board top](previews/top.png)

## Files

- `leg_board.py` generates the Gerbers and the parts list, and checks the design rules and connections.
- `verify.py` renders the Gerbers with gerbonara as an independent check.
- `BOM.csv` is the parts list.
- `gerbers/hexleg_leg_board_v2_gerbers.zip` is the file to upload to a board maker.

## Building the files

Run this from the main folder of the repository. The scripts write to the folder in which they are started, so this uses `out/`, which Git ignores:

```bash
pip install -r pcb/leg-board/requirements.txt
mkdir -p out/leg-board && cd out/leg-board
python3 ../../pcb/leg-board/leg_board.py
python3 ../../pcb/leg-board/verify.py gerbers_v2
```

The first script writes the Gerbers, a ZIP of them, and the parts list as `hexleg_leg_board_v2_BOM.csv`. It also prints the problems with the design rules
and connections. The second one draws the board from both sides. It needs the Cairo library on the computer.

## Order settings (PCBWay)

| Option | Value |
|---|---|
| Layers | 2 |
| Size | 30 x 20 mm (detected from the outline) |
| Thickness | 1.6 mm (must be 1.6: the card guides are sized for it) |
| Min track / spacing | 0.4 mm / 0.2 mm (standard 6/6 mil is fine) |
| Min hole | 0.4 mm |
| Copper | 1 oz |
| Surface finish | HASL (lead-free if you like) |
| Solder mask / silkscreen | any colour |
