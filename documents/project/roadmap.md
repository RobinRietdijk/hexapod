# Roadmap

## Document Overview

### Goal of this document

This document records the status of the project, the planned work and the decisions that have been made.

### Document structure

- **Project goal:** the intended result and the purpose of the project.
- **Done, Now, Next, Later:** the work, in order of execution.
- **Decisions:** choices that remain in force until the owner changes them.
- **Available parts:** components that can be used without a purchase.

### Reading instructions

The section *Now* describes the work in progress. Details and progress are recorded in the linked issues. The requirements for
the robot are defined in the [specification](../spec/README.md).

## Project goal

The goal is a six-legged robot that walks around the house. It is a hobby project for one person. Its purpose is enjoyment,
learning to work with AI and gaining a basic understanding of Rust.

## Done

- First leg designed, printed and assembled (v26)
- Leg board designed (v2), not ordered

## Now

- **One working leg**, moved by software developed in this project: [issue 9](https://github.com/RobinRietdijk/hexapod/issues/9)

## Next

- **A robot that walks**, controlled from a computer or phone: [issue 10](https://github.com/RobinRietdijk/hexapod/issues/10)

## Later

Autonomous behaviour and exploration, a "sense of being", AI, cameras, sound, lidar and a charging station.
Nothing has been built or purchased for these features.

## Decisions

- **Budget:** a few hundred in total. Available parts are used first. Every purchase requires a proposal that states the item,
  the reason and the price. The owner decides.
- **Servos:** the MG996R remains in use for the time being. The design must suit this servo.
- **Software:** the simulator and the controller are in Rust. The CAD and board scripts are in Python.
- **Design:** all aspects of the current leg and leg board are open to change.
- **Roles:** the owner sets goals and priorities, reviews and merges. Claude designs and writes the code, and explains it.

## Available parts

- Bambu Lab X1C printer
- Approximately 20 MG996R servos
- A few PCA9685 servo drivers
- Raspberry Pi 4
- Two 4x AA battery packs
