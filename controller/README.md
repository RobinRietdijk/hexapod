# Controller

Not started. Known so far:

- 18 servos on 2x PCA9685 over I2C (legs 1-3 on board #1, legs 4-6 on board #2, 3 channels per leg).
- Per-servo calibration file with offset, direction, µs per degree, pulse limits and soft limits (issue #3),
  e.g. `config/calibration.yaml`.
- Every command goes through the calibration and the soft limits before it reaches the PCA9685.
- Kinematics shared with `sim/`.
