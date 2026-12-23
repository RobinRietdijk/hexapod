# Spec

What the finished robot must do. This is the source of truth: we build what is written here, and nothing without a
demand behind it. It does not say what already works. For that, see the README of each part, listed in the [main README](../../README.md).

## How a demand is written

- It has a number that never changes or gets reused, such as `LEG-3`. Issues, code and tests refer to it.
  The letters differ from the part codes of issues (`CAD`, `PCB` and so on), so the two can't be confused.
- It says **must** or **must not**, and it can be tested.
- It says what is needed, not how to build it.
- It names the version it belongs to: *working leg*, *walking robot* or *later*. Demands for later are goals without detail.

If a demand turns out to be wrong or impossible, change the spec first, with the owner's approval, and then the code.

Each topic has its own page in this folder.
