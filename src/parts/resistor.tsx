import { G, Path, Rect } from '#svg';
import { long } from '../geometry.js';
import { Lying } from '../shapes.js';
import { isPrecision, resistorBands, type BandColor, type BandOptions } from '../values.js';
import { endsApart, looseLying, type DrawingProps, type PartDefinition } from './define.js';

/** Two interchangeable ends. */
export type Resistor = { kind: 'resistor'; value: string } & BandOptions;

const BANDS: Record<BandColor, string> = {
  black: '#1b1b1b', brown: '#7a4320', red: '#c8322b', orange: '#e87a1d', yellow: '#ecc92c', green: '#2f8a4c',
  blue: '#2856a8', violet: '#7c4a9e', grey: '#77777a', white: '#fbfbfb', gold: '#a8842c', silver: '#c3c5c8',
};
// From @wokwi/elements (MIT, Copyright (c) 2020 Uri Shaked); see THIRD_PARTY_NOTICES.md.
const BODY =
  'm4.6918 0c-1.0586 0-1.9185 0.67468-1.9185 1.5022 0 0.82756 0.85995 1.4978 1.9185 1.4978 0.4241 0 0.81356-0.11167 1.1312-0.29411h4.0949c0.31802 0.18313 0.71075 0.29411 1.1357 0.29411 1.0586 0 1.9185-0.67015 1.9185-1.4978 0-0.8276-0.85995-1.5022-1.9185-1.5022-0.42499 0-0.81773 0.11098-1.1357 0.29411h-4.0949c-0.31765-0.18244-0.7071-0.29411-1.1312-0.29411z';

/** The end bands sit on the body's bulges, so they are taller; a known tolerance band goes on the far one. */
function bandAt(i: number, count: number, toleranceKnown: boolean): { x: number; half: number } {
  if (count === 1) return { x: 7.87, half: 1.2 };
  if (i === 0) return { x: 4.69, half: 1.42 };
  if (toleranceKnown && i === count - 1) return { x: 11.05, half: 1.42 };
  return { x: 4.9 + i * 1.4, half: 1.2 };
}

function Drawing({ part, pins, theme }: DrawingProps<Resistor>) {
  const bands = resistorBands(part.value, part) ?? [];
  const film = part.digits === 3 || isPrecision(part.tolerance);
  return (
    <Lying pins={pins} theme={theme}>
      <G transform="scale(0.65) translate(-7.87 -1.5)">
        <Path d={BODY} fill={film ? '#8fb8cf' : '#dcc39a'} />
        {bands.map((color, i) => {
          const { x, half } = bandAt(i, bands.length, part.tolerance !== undefined && bands.length > 3);
          return <Rect key={i} x={x - 0.45} y={1.5 - half} width={0.9} height={half * 2} fill={BANDS[color]} />;
        })}
        <Rect x={3.9} y={0.55} width={8} height={0.4} rx={0.2} fill="#ffffff" opacity={0.35} />
        <Path d={BODY} fill="none" stroke={theme.outline} strokeWidth={0.2} />
      </G>
    </Lying>
  );
}

export const resistor: PartDefinition<Resistor> = {
  pins: () => ['1', '2'],
  describe(part) {
    const bands = resistorBands(part.value, part);
    return `${part.value} resistor${bands ? ` (${bands.join(', ')})` : ''}`;
  },
  misfit: (_, pins) => endsApart(pins),
  footprint: (_, pins) => ({ boxes: long(pins, 6.6, 1.9), raised: true }),
  Front: Drawing,
  loose: looseLying,
  ask: '(pins 1, 2): ends 3 to 12 holes apart. value like "220Ω", or "220Ω metal film" when it is one.',
  read: ({ value }) => ({ kind: 'resistor', value: value ?? '', ...(/metal.?film|1\s*%/i.test(value ?? '') ? { digits: 3 as const } : {}) }),
};
