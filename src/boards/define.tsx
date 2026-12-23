import type { ComponentType } from 'react';

import { Text } from '#svg';
import { n, type Point } from '../geometry.js';
import type { Theme } from '../theme.js';

/** A hole, and the name of everything the board itself joins it to. */
export type Hole = Point & { net: string };
export type Surface = {
  width: number;
  top: number;
  bottom: number;
  find(name: string): Hole | null;
  /** `flipped` is the underside, as you see it after turning the board over sideways. */
  Drawing: ComponentType<{ theme: Theme; flipped: boolean }>;
};

export function Mark({ children, x, y, size, fill }: Point & { children: string; size: number; fill: string }) {
  return <Text x={n(x)} y={n(y + size * 0.35)} fontFamily="Helvetica, Arial, sans-serif" fontSize={size} textAnchor="middle" fill={fill}>{children}</Text>;
}
