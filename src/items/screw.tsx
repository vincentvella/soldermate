import { Path, Rect } from '#svg';
import { n } from '../geometry.js';
import { edge } from '../theme.js';
import { STEEL, type ItemDefinition } from './define.js';

/** A socket cap screw, from the side. Its head is about twice as wide as its thread, and as deep. */
export type Screw = { kind: 'screw'; /** Millimetres: an M2×8 is 2 and 8. */ diameter: number; length: number };

export const screw: ItemDefinition<Screw> = {
  describe: ({ diameter, length }) => `M${diameter}×${length} screw`,
  size: ({ diameter, length }) => [diameter + length, diameter * 1.9],
  Art({ item: { diameter: d, length }, theme }) {
    const y = d * 0.45;
    const turns = Array.from({ length: Math.floor(length / (d * 0.3)) }, (_, i) => d * (1.1 + i * 0.3));
    return (
      <>
        <Rect x={d * 0.9} y={n(y)} width={n(length + d * 0.1)} height={d} rx={n(d * 0.1)} fill={STEEL} {...edge(theme)} />
        <Path d={turns.map((x) => `M${n(x)} ${n(y)}l${n(d * 0.12)} ${d}`).join('')} stroke="#7d848b" strokeWidth={n(d * 0.08)} fill="none" />
        <Rect width={d} height={n(d * 1.9)} rx={n(d * 0.12)} fill="#8b9198" {...edge(theme)} />
        <Path d={[0.35, 0.65, 0.95, 1.25, 1.55].map((at) => `M${n(d * 0.15)} ${n(d * at)}H${n(d * 0.85)}`).join('')} stroke="#6b7178" strokeWidth={n(d * 0.06)} fill="none" />
      </>
    );
  },
};
