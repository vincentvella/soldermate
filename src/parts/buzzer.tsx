import { Circle } from '#svg';
import { disc, distance, middle, n, type Point } from '../geometry.js';
import { Label, Line } from '../shapes.js';
import { edge } from '../theme.js';
import { oneOf, type DrawingProps, type PartDefinition } from './define.js';

const TYPES = ['active', 'passive'] as const;
/** The usual 12mm can: plus, minus. An active one beeps when powered; a passive one plays the tone it is sent. */
export type Buzzer = { kind: 'buzzer'; type: (typeof TYPES)[number] };

function Drawing({ pins, theme }: DrawingProps<Buzzer>) {
  const { x, y } = middle(pins);
  const [plus] = pins as [Point];
  return (
    <>
      <Line from={pins[0]!} to={pins[1]!} color={theme.lead} width={0.5} />
      <Circle cx={n(x)} cy={n(y)} r={6} fill="#26282b" {...edge(theme)} />
      <Circle cx={n(x)} cy={n(y)} r={1.2} fill="#0f0f10" stroke="#55595f" strokeWidth={0.2} />
      <Label x={x + (plus.x - x) * 0.85} y={y + (plus.y - y) * 0.85} size={2.4} width={2.4} fill="#ffffff">+</Label>
    </>
  );
}

export const buzzer: PartDefinition<Buzzer> = {
  pins: () => ['+', '-'],
  describe: ({ type }) => `${type} buzzer`,
  misfit: (_, pins) => (Math.abs(distance(pins[0]!, pins[1]!) - 3) < 0.01 ? null : 'needs its legs exactly 3 holes apart'),
  footprint: (_, pins) => ({ boxes: disc(middle(pins), 12), raised: false }),
  Front: Drawing,
  loose: () => ({ pins: [{ x: 0, y: 0 }, { x: 7.62, y: 0 }], view: { x: -2.6, y: -6.4, w: 12.8, h: 12.8 } }),
  ask: '(+, -): a 12mm round can, legs exactly 3 holes apart. value is active (beeps when powered) or passive (plays the tone it is sent). A 5V one can draw more than a controller pin gives: switch it with a transistor.',
  read: ({ id, value }) => ({ kind: 'buzzer', type: oneOf(value, TYPES, `${id}'s value`) }),
};
