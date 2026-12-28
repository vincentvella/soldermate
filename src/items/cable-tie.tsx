import { Path, Rect } from '#svg';
import { edge } from '../theme.js';
import { type ItemDefinition } from './define.js';

/** A nylon cable tie, closed in a loop. */
export type CableTie = { kind: 'cable-tie' };

export const cableTie: ItemDefinition<CableTie> = {
  describe: () => 'cable tie',
  size: () => [30, 27],
  Art: ({ theme }) => (
    <>
      <Path d="M20 5.5A11 11 0 1 0 23.4 11.5M20 5.5L28.5 1.5" stroke={theme.outline} strokeWidth={2.9} strokeLinecap="round" fill="none" />
      <Path d="M20 5.5A11 11 0 1 0 23.4 11.5M20 5.5L28.5 1.5" stroke="#eceae3" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <Rect x={18.6} y={3.6} width={6.4} height={5.4} rx={0.8} fill="#dcd9cf" {...edge(theme)} transform="rotate(-25 21.8 6.3)" />
    </>
  ),
};
