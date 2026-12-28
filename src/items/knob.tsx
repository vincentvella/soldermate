import { Circle, Path } from '#svg';
import { edge } from '../theme.js';
import { BLACK, STEEL, type ItemDefinition } from './define.js';

/** A control knob with a metal cap, from above. */
export type Knob = { kind: 'knob' };

export const knob: ItemDefinition<Knob> = {
  describe: () => 'control knob',
  size: () => [15, 15],
  Art: ({ theme }) => (
    <>
      <Circle cx={7.5} cy={7.5} r={7.5} fill={BLACK} {...edge(theme)} />
      <Circle cx={7.5} cy={7.5} r={6.9} fill="none" stroke="#55595f" strokeWidth={1} strokeDasharray="0.45 0.45" />
      <Circle cx={7.5} cy={7.5} r={5.4} fill="#3a3d42" stroke={STEEL} strokeWidth={0.4} />
      <Path d="M7.5 1V5" stroke="#ffffff" strokeWidth={0.7} strokeLinecap="round" />
    </>
  ),
};
