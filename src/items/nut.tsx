import { Circle, Path } from '#svg';
import { n } from '../geometry.js';
import { edge } from '../theme.js';
import { hole, STEEL, type ItemDefinition } from './define.js';

/** A hex nut, from above. */
export type Nut = { kind: 'nut'; /** Of the thread, in mm. */ diameter: number };

export const nut: ItemDefinition<Nut> = {
  describe: ({ diameter }) => `M${diameter} nut`,
  size: ({ diameter }) => [diameter * 2.31, diameter * 2],
  Art({ item: { diameter: d }, theme }) {
    const [x, r] = [d * 1.155, d / 2];
    const hexagon = `M${n(d * 0.5775)} 0H${n(d * 1.7325)}L${n(d * 2.31)} ${d}L${n(d * 1.7325)} ${n(d * 2)}H${n(d * 0.5775)}L0 ${d}Z`;
    return (
      <>
        <Path d={`${hexagon}${hole(x, d, r)}`} fillRule="evenodd" fill={STEEL} {...edge(theme)} />
        <Circle cx={n(x)} cy={d} r={n(d * 0.6)} fill="none" stroke="#7d848b" strokeWidth={n(d * 0.06)} />
      </>
    );
  },
};
