# Assembly of one leg

## Print

- PLA or PETG. PETG creeps less where parts are clamped or pressed.
- Print with the orientation of the STL (parts are exported in their print orientation).
- Axle pins and armour pins: 100 % infill.
- Foot tip cap: TPU.
- Print `test_servo_pod.stl` and `stl/tests/bearing_fit_test_608.stl` first on a new printer to check servo and bearing fit.

## Hardware per leg

- 3x MG996R with horns
- 3x 608 bearing, one per joint (in the bracket, on the axle pin of the pod)
- 3x printed axle pin (`joint_axle.stl`)
- M3 bolts and nuts: 3 per servo for the tabs (the servo cover uses the same bolts), 2 for the shoulder lock,
  plus the tibia root/link and the feet. The screws that come with the servo are too long for the horn.
- Armour pins: printed
- 1 leg board (see [leg board](../../pcb/leg-board/README.md))

## Order

1. Press the tab nuts for the long end of the servo into their pockets, from inside the servo pocket.
2. Put the servo in its pod with the cable at the bottom, route the cable down the drop channel, out at the open corner, and into the duct.
3. Push the shaft-end nut into its pocket from the outer face.
4. Put the servo cover over the servo, with the shaft through its opening. This must be done before the horn is on, because the horn is wider than
   the opening.
5. Bolt the cover and the servo tabs to the pod with the same 3 bolts (the 4th hole is taken by the cable exit).
6. Centre the servo before fitting the horn (drive it to 1500 µs), then fit the horn.
7. Press the 608 into the bracket, set the bracket over the pod, press the axle pin in from outside until the flange clamps the inner ring.
8. Bolt the bracket to the horn.
9. Leave a free loop of about 30 mm in each cable at each joint.
10. Mount the leg board in the shoulder card guides, plug the 3 servos in.
11. To mount the leg, slide the shoulder into a matching slot (`body_slot_test.stl` is one) and lock it with the 2 M3 bolts.
