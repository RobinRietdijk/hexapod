# Simulator

Not started. Planned:

- Leg kinematics from the CAD numbers (coxa 77.5, femur 95, tibia 225 to the tip, 16° tibia elbow) and joint limits
  from `cad/leg/build_leg.py` (mechanical free range) combined with the servo travel (issue #3).
- Inverse kinematics per leg, body pose, and gaits (tripod first, then wave/ripple).
- Choosing the neutral pose per joint for servo calibration (issue #3).
- Reuse the same kinematics module in the controller, so sim and robot can't drift apart.
