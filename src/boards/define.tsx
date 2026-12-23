import type { ComponentType } from 'react';

import { G, Text } from '#svg';
import { n, PITCH, type Point } from '../geometry.js';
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

type EdgeNamesProps = { rows: { name: string; y: number }[]; columns: { name: string; x: number }[]; width: number; top: number; bottom: number; theme: Theme };

/** Row letters down both sides of a board, and column numbers along both long edges. */
export function EdgeNames({ rows, columns, width, top, bottom, theme }: EdgeNamesProps) {
  return (
    <>
      {rows.map(({ name, y }) => (
        <G key={name}>
          <Mark x={0.8} y={y} size={1.3} fill={theme.print}>{name}</Mark>
          <Mark x={width - 0.8} y={y} size={1.3} fill={theme.print}>{name}</Mark>
        </G>
      ))}
      {columns.map(({ name, x }) => (
        <G key={name}>
          <Mark x={x} y={top + 0.8} size={1.2} fill={theme.print}>{name}</Mark>
          <Mark x={x} y={bottom - 0.8} size={1.2} fill={theme.print}>{name}</Mark>
        </G>
      ))}
    </>
  );
}

export const upTo = (count: number) => Array.from({ length: count }, (_, i) => i + 1);
/** Holes as one path of dots, to stroke with a round cap: hundreds of elements would be slow. */
export const dots = (holes: Point[]) => holes.map(({ x, y }) => `M${n(x)} ${n(y)}h0.01`).join('');
