import { Circle, Rect } from '#svg';
import { long, middle, n } from '../geometry.js';
import { FromAbove, Label, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { ceramicCode } from '../values.js';
import { legsWithin3, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** Two interchangeable legs. */
export type Ceramic = { kind: 'ceramic'; value: string };

function Front({ part, pins, theme }: DrawingProps<Ceramic>) {
  const { x, y } = stand(pins);
  const code = ceramicCode(part.value);
  return (
    <>
      <Legs pins={pins} theme={theme} />
      <Circle cx={n(x)} cy={n(y - 2.2)} r={2.6} fill="#d9994c" {...edge(theme)} />
      {code && <Label x={x} y={y - 2.2} size={1.7} width={4.2} fill="#4a2a0c">{code}</Label>}
    </>
  );
}

function Above({ part, pins, theme }: DrawingProps<Ceramic>) {
  const code = ceramicCode(part.value);
  return (
    <>
      <FromAbove pins={pins} theme={theme}>
        <Rect x={-2.6} y={-1} width={5.2} height={2} rx={1} fill="#d9994c" {...edge(theme)} />
      </FromAbove>
      {code && <Label {...middle(pins)} size={1.4} width={4} fill="#4a2a0c">{code}</Label>}
    </>
  );
}

export const ceramic: PartDefinition<Ceramic> = {
  pins: () => ['1', '2'],
  describe({ value }) {
    const code = ceramicCode(value);
    return `${value} ceramic capacitor${code && code !== value ? ` (marked ${code})` : ''}`;
  },
  misfit: (_, pins) => legsWithin3(pins),
  footprint: (_, pins) => ({ boxes: long(pins, 5.2, 2), raised: true }),
  Front,
  Above,
  loose: () => looseStanding(2),
  ask: '(1, 2): legs 1 to 3 holes apart. value like "100nF".',
  read: ({ value }) => ({ kind: 'ceramic', value: value ?? '' }),
};
