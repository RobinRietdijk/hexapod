# Roadmap

## 1. Document Overview

### 1.1 Goal of this document

This document records the status of the project, the planned work and the decisions that have been made.

### 1.2 Document structure

- **Project goal:** the intended result and the purpose of the project.
- **Done, Now, Next, Later:** the work, in order of execution. Details and progress are recorded in the linked issues.
- **Decisions:** choices that remain in force until the owner changes them.
- **Available parts:** components that can be used without a purchase.

## 2. Project goal

The goal is a six-legged robot that walks around the house. It is a hobby project for one person. Its purpose is enjoyment,
learning to work with AI and gaining a basic understanding of Rust.

## 3. Done

- First leg designed, printed and assembled (v26)
- Leg board designed (v2), not ordered

## 4. Now

- **Detailed specs of the finished robot**, before other work continues: [issue 41](https://github.com/RobinRietdijk/hexapod/issues/41)

## 5. Next

- **One working leg**, moved by software developed in this project: [issue 9](https://github.com/RobinRietdijk/hexapod/issues/9)
- **A robot that walks**, controlled from a computer or phone: [issue 10](https://github.com/RobinRietdijk/hexapod/issues/10)

## 6. Later

Autonomous behaviour and exploration, a "sense of being", AI, cameras, sound, lidar and a charging station.
Nothing has been built or purchased for these features.

## 7. Decisions

- **Budget:** a few hundred in total. Available parts are used first. Every purchase requires a proposal that states the item,
  the reason and the price. The owner decides.
- **Servos:** the MG996R remains in use for the time being. The design must suit this servo.
- **Software:** the simulator and the programs on the robot are in Rust, and communicate without a toolkit such as ROS 2. The
  part of the web page that runs in the browser is in TypeScript. The CAD and board scripts are in Python. All other scripts,
  such as those for the documents and the pipeline, are in TypeScript.
- **Way of working:** the documents, checks, rules and pipeline come from the
  [baseline](https://github.com/RobinRietdijk/baseline), which is leading. Only what concerns the robot itself is decided here.
- **Design:** all aspects of the current leg and leg board are open to change.
- **Roles:** the owner sets goals and priorities, reviews and merges. Claude designs and writes the code, and explains it.

## 8. Available parts

- Bambu Lab X1C printer
- Approximately 20 MG996R servos
- A few PCA9685 servo drivers
- Raspberry Pi 4
- Two 4x AA battery packs
