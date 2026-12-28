import type { ReactNode } from 'react';

import { Circle, G, Path, Text } from '#svg';
import { degrees, middle, n, type Point } from './geometry.js';
import type { Theme } from './theme.js';

export function Line({ from, to, color, width }: { from: Point; to: Point; color: string; width: number }) {
  return <Path d={`M${n(from.x)} ${n(from.y)}L${n(to.x)} ${n(to.y)}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" />;
}

type PrintProps = Point & { children: string; size: number; fill: string; /** Degrees, about the point. */ turn?: number; anchor?: 'start' | 'middle' | 'end' };

/**
 * All text goes through here. It is set 100 times too large and shrunk again, because macOS measures type only a few units
 * tall wrongly and then puts it off-centre.
 */
export function Print({ children, x, y, size, fill, turn, anchor = 'middle' }: PrintProps) {
  return (
    <Text transform={`translate(${n(x)} ${n(y)})${turn === undefined ? '' : ` rotate(${turn})`} scale(0.01)`} y={n(size * 35)} fontFamily="Helvetica, Arial, sans-serif" fontSize={n(size * 100)} textAnchor={anchor} fill={fill}>
      {children}
    </Text>
  );
}

/** Text centred on a point, shrunk to fit `width`. */
export function Label({ size, width, ...print }: Omit<PrintProps, 'anchor'> & { width: number }) {
  return <Print {...print} size={Math.min(size, width / (print.children.length * 0.62))} />;
}

export const WIRES = { red: '#d23b33', black: '#2b2b2b', blue: '#2f63bd', green: '#2f8a4c', yellow: '#e3b92a', orange: '#e87a1d', white: '#f2f2f2' };
export type WireColor = keyof typeof WIRES;

/** An insulated wire along any path. */
export function Cable({ d, color, theme }: { d: string; color: WireColor; theme: Theme }) {
  return (
    <>
      <Path d={d} stroke={theme.outline} strokeWidth={1.1} strokeLinecap="round" fill="none" />
      <Path d={d} stroke={WIRES[color]} strokeWidth={0.85} strokeLinecap="round" fill="none" />
    </>
  );
}

/** A body lying on its leads: children are drawn along +x around 0,0 and turned to run from the first pin to the second. */
export function Lying({ pins, theme, children }: { pins: Point[]; theme: Theme; children: ReactNode }) {
  const [a, b] = pins as [Point, Point];
  const { x, y } = middle(pins);
  return (
    <>
      <Line from={a} to={b} color={theme.lead} width={0.5} />
      <G transform={`translate(${n(x)} ${n(y)}) rotate(${n(degrees(a, b))})`}>{children}</G>
    </>
  );
}

/** Where a standing body sits above its legs; `facing` is -1 when it is seen from behind. */
export function stand(pins: Point[]) {
  return { x: middle(pins).x, y: Math.min(...pins.map((p) => p.y)) - 2.2, facing: pins[pins.length - 1]!.x < pins[0]!.x ? -1 : 1 };
}
/** The legs up to a standing body. */
export function Legs({ pins, theme, spread = 1 }: { pins: Point[]; theme: Theme; spread?: number }) {
  const { x, y } = stand(pins);
  return pins.map((p, i) => <Line key={i} from={p} to={{ x: x + (p.x - x) * spread, y: y - 0.3 }} color={theme.lead} width={0.5} />);
}

/** A standing part seen from above: its splayed legs, then children turned to run from the first pin to the second. */
export function FromAbove({ pins, theme, children }: { pins: Point[]; theme: Theme; children: ReactNode }) {
  const at = middle(pins);
  return (
    <>
      {pins.map((p, i) => <Line key={i} from={p} to={{ x: at.x + (p.x - at.x) * 0.5, y: at.y + (p.y - at.y) * 0.5 }} color={theme.lead} width={0.5} />)}
      <G transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(degrees(pins[0]!, pins[1]!))})`}>{children}</G>
    </>
  );
}

/** The path of a circle around 0,0 with the slice beyond `cut` on its +x side taken off. */
export const cutCircle = (r: number, cut: number) => {
  const h = Math.sqrt(r * r - cut * cut);
  return `M${n(cut)} ${n(-h)}A${r} ${r} 0 1 0 ${n(cut)} ${n(h)}Z`;
};

export function Pad({ at, r }: { at: Point; r: number }) {
  return <Circle cx={n(at.x)} cy={n(at.y)} r={r} fill="#d8c590" />;
}
