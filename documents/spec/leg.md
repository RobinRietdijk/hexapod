# Working leg

One complete leg on a stand, moved by our own software. All demands on this page belong to the version *working leg*.

## Movement

- **LEG-1** The leg must be able to go to a rest position.
- **LEG-2** The leg must be able to move its foot to a point the user chooses. The foot must end within 1 cm of that point.
- **LEG-3** The leg must be able to repeat a walking step until the user stops it.
- **LEG-4** The leg must repeat the walking step for 10 minutes without a servo failing, hitting its end stop or getting too hot
  to keep a finger on.
- **LEG-5** No movement may pull on a cable.

## Control

- **USE-1** The user must control the leg by typing commands in a text program on the Raspberry Pi, opened over SSH.
- **USE-2** The program must work from a computer, and from a phone with an SSH app.
- **USE-3** One key must stop the leg at any moment, without pressing Enter. The program must always show which key that is.
- **USE-4** The program must be able to list its commands, with an example of each.

## Simulator

- **VIEW-1** The simulator must show the leg in 3D on the user's computer.
- **VIEW-2** The user must be able to try every movement in the simulator before the real leg does it.
- **VIEW-3** The simulator and the real leg must make the same movement for the same command.

## Safety

- **SAFE-1** The leg must not move after power-on until the user gives the start command.
- **SAFE-2** After the stop key is pressed, the leg must stop within 0.5 seconds and hold its position.
- **SAFE-3** When the connection is lost, the leg must stop within 3 seconds and hold its position.
- **SAFE-4** There must be a physical way to cut the power to the servos that works without the software.
- **SAFE-5** The leg must refuse a command it can't carry out safely. It must not move, and it must say why.
- **SAFE-6** No command may move a joint past its safe limits.
- **SAFE-7** The leg must only be controllable over SSH on the home network, and never from the internet.
- **SAFE-8** SSH must only accept a key, not a password.
