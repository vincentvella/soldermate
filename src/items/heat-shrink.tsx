import { Path } from '#svg';
import { n } from '../geometry.js';
import { edge } from '../theme.js';
import { BLACK, type ItemDefinition } from './define.js';

/** A 20mm length of heat shrink tubing. */
export type HeatShrink = { kind: 'heat-shrink'; /** Before shrinking, in mm. */ diameter: number };

const LENGTH = 20;

export const heatShrink: ItemDefinition<HeatShrink> = {
  describe: ({ diameter }) => `${diameter}mm heat shrink`,
  size: ({ diameter }) => [LENGTH, diameter],
  Art({ item: { diameter: d }, theme }) {
    const [rx, ry] = [n(d * 0.2), n(d / 2)];
    return (
      <>
        <Path d={`M${rx} 0H${n(LENGTH - d * 0.2)}a${rx} ${ry} 0 0 1 0 ${d}H${rx}Z`} fill={BLACK} {...edge(theme)} />
        <Path d={`M${n(d * 0.5)} ${n(d * 0.24)}H${n(LENGTH - d * 0.4)}`} stroke="#ffffff" strokeWidth={n(d * 0.08)} strokeLinecap="round" opacity={0.3} />
        <Path d={`M0 ${ry}a${rx} ${ry} 0 1 0 ${n(d * 0.4)} 0a${rx} ${ry} 0 1 0 ${n(d * -0.4)} 0Z`} fill="#0f0f10" {...edge(theme)} />
      </>
    );
  },
};
