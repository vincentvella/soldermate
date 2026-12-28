import type { ComponentType } from 'react';

import { n } from '../geometry.js';
import type { Theme } from '../theme.js';

/** Something on the bench that a guide never places: a screw, a cable, a supply. To add one, write one of these and list it in `items/index.ts`. */
export type ItemDefinition<I> = {
  describe(item: I): string;
  /** Millimetres. */
  size(item: I): [width: number, height: number];
  /** Fills its size, from 0,0. */
  Art: ComponentType<{ item: I; theme: Theme }>;
};

export const STEEL = '#aeb4ba';
export const BLACK = '#26282b';

/** A circle as part of a path, so it can be cut out of one with `fillRule="evenodd"`. */
export const hole = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
