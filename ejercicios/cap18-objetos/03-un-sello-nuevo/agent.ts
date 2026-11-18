// What an agent answered when we asked it for Cross. It has a deliberate mistake: the exercise
// is to write the judge that finds it. Its comment says it pressed a cross of arm 2 and it looks right.
import { directions, opposite, requires, type Color, type Cursor, type Direction } from "rune";

/** A stamp: something that can be pressed on the grid. */
export interface Stamp {
  /** Presses the stamp with its south-west corner on the cursor's cell. The cursor ends where it started. */
  press(c: Cursor): void;
  /** How many marks `press` puts. */
  marks(): number;
}

/** One mark. */
export class Dot implements Stamp {
  readonly color: Color;

  constructor(color: Color) {
    this.color = color;
  }

  press(c: Cursor): void {
    c.put(this.color);
  }

  marks(): number {
    return 1;
  }
}

/** A row of `length` marks towards the east. Precondition: `length` is at least 1. */
export class Bar implements Stamp {
  readonly color: Color;
  readonly length: number;

  constructor(color: Color, length: number) {
    requires(Number.isInteger(length) && length >= 1, `a bar is at least 1 long, not ${length}`);
    this.color = color;
    this.length = length;
  }

  press(c: Cursor): void {
    for (let i = 0; i < this.length; i++) {
      c.put(this.color);
      if (i < this.length - 1) c.move("east");
    }
    for (let i = 0; i < this.length - 1; i++) c.move("west");
  }

  marks(): number {
    return this.length;
  }
}

/** The border of a `width` by `height` rectangle. Precondition: both are at least 2. */
export class Frame implements Stamp {
  readonly color: Color;
  readonly width: number;
  readonly height: number;

  constructor(color: Color, width: number, height: number) {
    requires(Number.isInteger(width) && Number.isInteger(height) && width >= 2 && height >= 2, "a frame is at least 2 by 2");
    this.color = color;
    this.width = width;
    this.height = height;
  }

  press(c: Cursor): void {
    const sides: readonly (readonly [Direction, number])[] = [
      ["east", this.width - 1],
      ["north", this.height - 1],
      ["west", this.width - 1],
      ["south", this.height - 1],
    ];
    for (const [d, steps] of sides) {
      for (let i = 0; i < steps; i++) {
        c.put(this.color);
        c.move(d);
      }
    }
  }

  marks(): number {
    return 2 * this.width + 2 * this.height - 4;
  }
}

/** Walks `steps` cells towards `d`. */
function walk(c: Cursor, d: Direction, steps: number): void {
  for (let i = 0; i < steps; i++) c.move(d);
}

/**
 * A cross: a center and four arms of `arm` marks, in a square of side 2 * arm + 1.
 * Precondition: `arm` is at least 1.
 */
export class Cross implements Stamp {
  readonly color: Color;
  readonly arm: number;

  constructor(color: Color, arm: number) {
    requires(Number.isInteger(arm) && arm >= 1, `a cross has arms of at least 1, not ${arm}`);
    this.color = color;
    this.arm = arm;
  }

  press(c: Cursor): void {
    walk(c, "east", this.arm);
    walk(c, "north", this.arm);
    for (const d of directions) {
      // Each arm, from the center outwards.
      for (let i = 0; i <= this.arm; i++) {
        c.put(this.color);
        if (i < this.arm) c.move(d);
      }
      walk(c, opposite(d), this.arm);
    }
    walk(c, "west", this.arm);
    walk(c, "south", this.arm);
  }

  marks(): number {
    return 4 * this.arm + 1;
  }
}
