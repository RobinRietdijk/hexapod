# Project definition

What we are making and within which limits. Plans, skills and designs follow from this page.
Anything marked **Open** is not decided yet.

## Goal

A six-legged robot that walks around the house. It is a hobby project for one person: for fun, and to learn.
Learning means two things: working well with AI, and getting some understanding of Rust.

## First version

- Walks on flat indoor floors, which can be a bit slippery.
- Is controlled remotely from a computer or phone.

**Open:** when it counts as finished. Proposal: it stands up, walks forwards and backwards and turns on command, for
10 minutes without a servo overheating.

## Later, not now

Autonomous behaviour and exploring, a "sense of being", AI, cameras, sound, lidar and a charging station.
We don't build or buy anything for these yet. We only avoid choices that would block them, when that costs nothing extra.

## Limits

- **Budget comes first:** a few hundred in total. Nothing is bought just to try it out.
- **Use what is already there first**, before anything is bought.
- Every purchase starts with a short proposal: what, why, the price, and why the parts we have won't do. The owner decides.
- **Open:** the maximum size and weight, and whether there is a deadline.

## What we have

- Bambu Lab X1C 3D printer
- About 20 MG996R servos. A hexapod with 3 per leg needs 18, so there are about 2 spares.
- A few PCA9685 servo drivers. Two are needed for 18 servos.
- Raspberry Pi 4
- 2 battery packs for 4 AA cells each
- One printed and assembled leg, and a leg board design that has not been ordered

The leg and the board are a head start. Everything about them may change.

## How we work

- The owner acts as product owner: sets goals and priorities, decides on purchases, and reviews and merges.
- Claude does the design and the code, and explains them so the owner can understand how they work.
- **Open:** Rust for the robot's own software on the Raspberry Pi. That fits the learning goal, and a
  [Rust driver for the PCA9685](https://docs.rs/crate/pwm-pca9685/latest) exists. The CAD and board scripts stay in Python.

## Biggest risks

Both are rough estimates. They need a test or a decision before we design or order more.

### 1. The servos are probably too weak for the current leg

- An MG996R [stalls at 9.4 to 11 kg·cm](https://people.ece.cornell.edu/land/courses/ece4760/FinalProjects/f2017/kmv48_rp625/kmv48_rp625/kmv48_rp625/MG996RTowerPro.pdf).
  A common guideline is to [plan on half of that](https://roboticsengineering.in/components/mg996r-servo/), so about 5.
- The whole robot would weigh roughly 2.5 to 2.8 kg: 1 kg of servos, 1 to 1.2 kg of printed legs, and a guessed 0.6 kg for the rest.
- Standing on three legs, with the feet 10 to 19 cm out from the hip's lifting joint, each lifting servo needs roughly 9 to 18 kg·cm.
  The middle leg carries more.
- One builder [replaced all 18 MG996Rs](https://www.hackster.io/Deadpohl/building-an-18-dof-hexapod-a-20-year-dream-finally-walking-8b8d9c)
  because of vibration, noise and burnout.

Free things to try first: shorter and lighter legs, feet closer to the body, and a slower walk with more feet on the ground.
A free test: load the leg we have and see what it really lifts.

### 2. The AA packs can't power the whole robot

- A walking robot could need around 9 A: 18 servos at the [0.5 A low end of their running current](https://people.ece.cornell.edu/land/courses/ece4760/FinalProjects/f2017/kmv48_rp625/kmv48_rp625/kmv48_rp625/MG996RTowerPro.pdf).
  Peaks are far higher.
- Fresh alkaline AA cells have [0.15 to 0.3 ohm of internal resistance](https://data.energizer.com/pdfs/E91_Max_NA.pdf) each.
  Sharing 9 A, each 6 V pack would lose about 2.7 to 5.4 V. Rechargeable cells do better, but probably not enough.
- The Raspberry Pi 4 also needs [its own steady 5 V at 3 A](https://pip-assets.raspberrypi.com/categories/545-raspberry-pi-4-model-b/documents/RP-008344-DS-2-raspberry-pi-4-product-brief.pdf).

The packs may do for testing one or two servos. **Open:** how the first version is powered. This is probably the first thing to buy.
