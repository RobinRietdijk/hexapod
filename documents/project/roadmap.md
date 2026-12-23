# Roadmap

Where the project stands and what we agreed. Details and progress live in the linked issues.

**Goal:** a six-legged robot that walks around the house. A hobby project for one person, for fun and to learn
to work with AI and understand some Rust.

## Done

- First leg designed, printed and assembled (v26)
- Leg board designed (v2), not ordered

## Now

- **One working leg**, moved by our own software: [issue 9](https://github.com/RobinRietdijk/hexapod/issues/9)

## Next

- **A robot that walks**, controlled from a computer or phone: [issue 10](https://github.com/RobinRietdijk/hexapod/issues/10)

## Later

Autonomous behaviour and exploring, a "sense of being", AI, cameras, sound, lidar, a charging station.
Nothing is built or bought for these yet.

## Decisions

- **Budget:** a few hundred in total. Use what we have first. Every purchase starts with a proposal (what, why, price),
  and the owner decides.
- **Servos:** the MG996R stays for now, so the design has to suit it.
- **Software:** the simulator and the controller are in Rust. The CAD and board scripts are in Python.
- **Design:** everything about the current leg and board may still change.
- **Roles:** the owner sets goals and priorities, reviews and merges. Claude designs and writes the code, and explains it.

## Parts we have

Bambu Lab X1C printer, about 20 MG996R servos, a few PCA9685 servo drivers, a Raspberry Pi 4, two 4x AA battery packs.
