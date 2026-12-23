import type { ComponentType } from 'react';

import { distance, PITCH, type Box, type Point } from '../geometry.js';
import type { Theme } from '../theme.js';

/** One placed part in a model's reply. */
export type Placed = { id: string; kind: string; value: string | null; size: string | null; color: string | null; /** Only for a breakout. */ pins?: string[] | null; holes: string[] };
export type DrawingProps<P> = { part: P; pins: Point[]; theme: Theme };

/** Everything the library knows about one kind of part. To add a kind, write one of these and list it in `parts/index.ts`. */
export type PartDefinition<P> = {
  /** Pin names in hole order. Pins that are always joined share a name. */
  pins(part: P): string[];
  /** What to look for in the drawer: "470Ω resistor (yellow, violet, brown)". */
  describe(part: P): string;
  /** Why it can't physically sit in these holes, or null. */
  misfit(part: P, pins: Point[], onBreadboard: boolean): string | null;
  /** The room its body takes on the board, seen from above. A `raised` body leaves the holes under it usable. */
  footprint(part: P, pins: Point[]): { boxes: Box[]; raised: boolean };
  /** A wire can be plugged or screwed onto its pins, so a wire may name a hole one of them is in. */
  takesWires?: boolean;
  /** As it looks on a breadboard. */
  Front: ComponentType<DrawingProps<P>>;
  /** As it looks on a perfboard, when that differs. */
  Above?: ComponentType<DrawingProps<P>>;
  /** Where its pins go, and the space around them, when it is drawn on its own. */
  loose(part: P): { pins: Point[]; view: Box };
  /** How to ask a model for one, after "- kind"; left out for kinds the board's own instructions cover. */
  ask?: string;
  /** Reads one from a model's reply. Throws a sentence the model can act on. */
  read(placed: Placed): P;
};

export const oneOf = <T extends string>(value: string | null, allowed: readonly T[], what: string): T => {
  if (!allowed.includes(value as T)) throw new Error(`${what} must be one of ${allowed.join(', ')}, not ${value}`);
  return value as T;
};

export const legsWithin3 = (pins: Point[]) => (distance(pins[0]!, pins[1]!) > 3.01 ? 'needs its legs within 3 holes of each other' : null);
export const endsApart = (pins: Point[]) => {
  const apart = distance(pins[0]!, pins[1]!);
  return apart < 2.99 || apart > 12 ? 'needs its ends 3 to 12 holes apart' : null;
};
/** Pins side by side in one row, in either direction. */
export const inARow = (pins: Point[]) => pins.every((p, i) => p.y === pins[0]!.y && Math.abs(p.x - pins[0]!.x - i * (pins[1]!.x - pins[0]!.x)) < 0.01) && distance(pins[0]!, pins[1]!) < 1.01;

/** Pins one hole apart in a straight line, along a row or a column. */
export const inALine = (pins: Point[]) => {
  const [a, b] = pins as [Point, Point];
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  return Math.min(Math.abs(dx), Math.abs(dy)) < 0.01 && distance(a, b) < 1.01 && pins.every((p, i) => Math.abs(p.x - a.x - i * dx) < 0.01 && Math.abs(p.y - a.y - i * dy) < 0.01);
};

export const looseLying = () => ({ pins: [{ x: 0, y: 0 }, { x: 4 * PITCH, y: 0 }], view: { x: -0.5, y: -1.6, w: 4 * PITCH + 1, h: 3.2 } });
export const looseStanding = (count: number, w = 5.8, h = 6.6) => ({
  pins: Array.from({ length: count }, (_, i) => ({ x: i * PITCH, y: 0 })),
  view: { x: ((count - 1) * PITCH) / 2 - w / 2 - 0.6, y: -h - 2.6, w: w + 1.2, h: h + 3 },
});
