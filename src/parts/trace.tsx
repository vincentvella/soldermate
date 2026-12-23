import { Path } from '#svg';
import { n, PITCH } from '../geometry.js';
import type { DrawingProps, PartDefinition } from './define.js';

/** Bare wire or solder beneath a perfboard, joining every hole it passes. Holes are its corners, in straight runs. */
export type Trace = { kind: 'trace' };

function Drawing({ pins, theme }: DrawingProps<Trace>) {
  const d = `M${pins.map((p) => `${n(p.x)} ${n(p.y)}`).join('L')}`;
  return (
    <>
      <Path d={d} stroke={theme.outline} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d={d} stroke="#d3d7db" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

export const trace: PartDefinition<Trace> = {
  pins: () => [], // none of its own
  describe: () => 'solder trace',
  misfit: () => null,
  footprint: () => ({ boxes: [], raised: true }),
  Front: Drawing,
  loose: () => ({ pins: [{ x: 0, y: 0 }, { x: 4 * PITCH, y: 0 }], view: { x: -0.8, y: -0.8, w: 4 * PITCH + 1.6, h: 1.6 } }),
  read: () => ({ kind: 'trace' }),
};
