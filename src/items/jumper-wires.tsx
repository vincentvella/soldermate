import { G, Path, Rect } from '#svg';
import { edge } from '../theme.js';
import { BLACK, STEEL, type ItemDefinition } from './define.js';

/** Loose jumper wires, in the usual mix of colours. */
export type JumperWires = { kind: 'jumper-wires'; /** Male is a pin, female a socket. */ ends: 'male-male' | 'male-female' | 'female-female' };

const COLORS = ['#d23b33', '#e3b92a', '#2f63bd'];

export const jumperWires: ItemDefinition<JumperWires> = {
  describe: ({ ends }) => `${ends.replace('-', '-to-')} jumper wires`,
  size: () => [52, 17],
  Art({ item, theme }) {
    const [left, right] = item.ends.split('-');
    return COLORS.map((color, i) => (
      <G key={color} transform={`translate(0 ${i * 6 + 2.5})`}>
        {left === 'male' && <Path d="M0.5 0H7" stroke={STEEL} strokeWidth={0.9} strokeLinecap="round" />}
        {right === 'male' && <Path d="M45 0H51.5" stroke={STEEL} strokeWidth={0.9} strokeLinecap="round" />}
        <Path d="M16 0H36" stroke={theme.outline} strokeWidth={2} />
        <Path d="M16 0H36" stroke={color} strokeWidth={1.6} />
        <Rect x={6} y={-1.7} width={11} height={3.4} rx={0.4} fill={BLACK} {...edge(theme)} />
        <Rect x={35} y={-1.7} width={11} height={3.4} rx={0.4} fill={BLACK} {...edge(theme)} />
      </G>
    ));
  },
};
