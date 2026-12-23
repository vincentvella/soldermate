import type { ComponentType } from 'react';

import { PITCH, type Point } from '../geometry.js';

export type ModulePin = { name: string; /** In holes from the first pin, seen from above. */ x: number; y: number };
/** A board or panel part with fixed pin spacing. To add one, write one of these and list it in `modules/index.ts`. */
export type ModuleDefinition = {
  pins: ModulePin[];
  /** Millimetres. */
  size: [width: number, height: number];
  /** How far the body's middle is from the middle of the pins. */
  offset?: Point;
  fill: string;
  /** Drawn around the middle, beneath the pin names. */
  Art: ComponentType;
  /** Anything a model laying it out should know. */
  note?: string;
};

export const column = (names: string[], x: number): ModulePin[] => names.map((name, y) => ({ name, x, y }));

/** How a module is turned (in quarter turns clockwise) to put its pins at these points, or null when they don't match its spacing. */
export function fitModule(offsets: readonly ModulePin[], pins: Point[]): { turn: number; mirrored: boolean } | null {
  if (offsets.length !== pins.length) return null;
  for (const mirrored of [false, true]) {
    for (let turn = 0; turn < 4; turn++) {
      const placed = offsets.map((o) => {
        let [x, y] = [mirrored ? -o.x : o.x, o.y];
        for (let i = 0; i < turn; i++) [x, y] = [-y, x];
        return { x: x * PITCH, y: y * PITCH };
      });
      const [dx, dy] = [pins[0]!.x - placed[0]!.x, pins[0]!.y - placed[0]!.y];
      if (placed.every((p, i) => Math.abs(p.x + dx - pins[i]!.x) < 0.01 && Math.abs(p.y + dy - pins[i]!.y) < 0.01)) return { turn, mirrored };
    }
  }
  return null;
}
