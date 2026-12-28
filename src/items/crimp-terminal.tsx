import { Path, Rect } from '#svg';
import { edge } from '../theme.js';
import { STEEL, type ItemDefinition } from './define.js';

/** A crimp contact for a housing, from above. */
export type CrimpTerminal = { kind: 'crimp-terminal' };

export const crimpTerminal: ItemDefinition<CrimpTerminal> = {
  describe: () => 'crimp terminal',
  size: () => [9, 3.4],
  Art: ({ theme }) => (
    <>
      <Rect x={3} y={1.1} width={5} height={1.2} fill="#8b9198" />
      <Rect y={0.6} width={3.6} height={2.2} rx={0.3} fill={STEEL} {...edge(theme)} />
      <Path d="M0.9 1.7H2.7" stroke="#6b7178" strokeWidth={0.4} />
      <Path d="M4.3 0.4H5.7V3H4.3Z" fill={STEEL} {...edge(theme)} />
      <Path d="M6.7 0H8.6V3.4H6.7Z" fill={STEEL} {...edge(theme)} />
    </>
  ),
};
