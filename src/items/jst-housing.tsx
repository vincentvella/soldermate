import { Path, Rect } from '#svg';
import { n } from '../geometry.js';
import { edge } from '../theme.js';
import { type ItemDefinition } from './define.js';

/** A JST XH plug before its crimped wires go in. It mates with the `jst-xh` connector. */
export type JstHousing = { kind: 'jst-housing'; pins: number };

export const jstHousing: ItemDefinition<JstHousing> = {
  describe: ({ pins }) => `${pins}-pin JST XH housing`,
  size: ({ pins }) => [pins * 2.5 + 2.4, 9.8],
  Art({ item: { pins }, theme }) {
    const w = pins * 2.5 + 2.4;
    const each = Array.from({ length: pins }, (_, i) => 1.2 + i * 2.5);
    return (
      <>
        <Path d={`M0 0H${n(w)}V7.4H${n(w - 0.7)}V9.8H0.7V7.4H0Z`} fill="#eee9dc" {...edge(theme)} />
        {each.map((x) => <Rect key={x} x={n(x + 0.55)} y={1.8} width={1.4} height={3.6} fill="#8f897b" />)}
        <Path d={each.slice(1).map((x) => `M${n(x)} 0.8V9`).join('')} stroke="#c9c2b0" strokeWidth={0.25} />
      </>
    );
  },
};
