import { G, Path, Rect } from '#svg';
import { edge, type Theme } from '../theme.js';
import { BLACK, STEEL, type ItemDefinition } from './define.js';

/** A few wires with a connector on one or both ends. */
export type PlugCable = { kind: 'plug-cable'; /** 2 to 8. */ pins: number; ends: [left: CableEnd, right: CableEnd] };
export type CableEnd = 'jst' | 'male' | 'red-housing' | 'bare';

const COLORS = ['#d23b33', '#2b2b2b', '#e3b92a', '#2f8a4c', '#2f63bd', '#e87a1d', '#f2f2f2', '#7c4a9e'];
const heightOf = (pins: number) => pins * 2 + 3;

/** Drawn for the left end; the wires start at x 9. */
function End({ end, height, pins, theme }: { end: CableEnd; height: number; pins: number; theme: Theme }) {
  if (end === 'bare') return null;
  const fill = { jst: '#eee9dc', male: BLACK, 'red-housing': '#c8322b' }[end];
  const each = Array.from({ length: pins }, (_, i) => 2.5 + i * 2);
  return (
    <>
      {end === 'male' && <Path d={each.map((y) => `M0 ${y}H4`).join('')} stroke={STEEL} strokeWidth={0.8} />}
      <Rect x={end === 'male' ? 3 : 0} width={end === 'male' ? 7 : 10} height={height} rx={0.6} fill={fill} {...edge(theme)} />
      {end !== 'male' && <Path d={each.map((y) => `M1.6 ${y}H5`).join('')} stroke="#000000" strokeWidth={0.8} opacity={0.4} />}
    </>
  );
}

export const plugCable: ItemDefinition<PlugCable> = {
  describe: ({ pins }) => `${pins}-pin cable`,
  size: ({ pins }) => [40, heightOf(pins)],
  Art({ item: { pins, ends: [left, right] }, theme }) {
    const height = heightOf(pins);
    return (
      <>
        {Array.from({ length: pins }, (_, i) => {
          const d = `M${left === 'bare' ? 2 : 9} ${2.5 + i * 2}H${right === 'bare' ? 36 : 31}`;
          return (
            <G key={i}>
              {(left === 'bare' || right === 'bare') && <Path d={`M${left === 'bare' ? 0.5 : 20} ${2.5 + i * 2}H${right === 'bare' ? 39.5 : 20}`} stroke={STEEL} strokeWidth={0.7} strokeLinecap="round" />}
              <Path d={d} stroke={theme.outline} strokeWidth={1.5} />
              <Path d={d} stroke={COLORS[i]} strokeWidth={1.2} />
            </G>
          );
        })}
        <End end={left} height={height} pins={pins} theme={theme} />
        <G transform="translate(40 0) scale(-1 1)"><End end={right} height={height} pins={pins} theme={theme} /></G>
      </>
    );
  },
};
