# HEXLEG leg board v2: ordering at PCBWay

Not ordered yet. Upload `gerbers/hexleg_leg_board_v2_gerbers.zip` as-is. Settings:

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
| Quantity | not decided: one leg needs 1, six legs need 6 (5 and 10 cost about the same) |

Parts (see `BOM.csv`): 3 right-angle 3-pin headers, Molex Mini-Fit Jr 5566-06A
(2x3 vertical, no pegs), a 330 uF 10 V electrolytic (6.3 mm, 2.5 mm pitch), a 0805 LED and a 0805 1k resistor.
All through-hole except the LED and resistor, which are optional (power indicator).

The header's pin positions are labelled on the back: 6V, S1 (coxa), S2 (femur), S3 (tibia), G (ground), NC (spare).
The body cable uses a Mini-Fit Jr 5557-06R receptacle with 5556 female crimps, wired to the same positions.

Check before ordering: compare the 5566-06A footprint (4.20 mm grid, 1.4 mm holes) against the drawing
of the exact header you buy.
