import { Circle, Rect } from '#svg';
import { long, middle, n } from '../geometry.js';
import { FromAbove, Label, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { legsWithin3, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** A temperature sensor whose resistance changes. Two interchangeable legs. */
export type Thermistor = { kind: 'thermistor'; value: string };

function Front({ part, pins, theme }: DrawingProps<Thermistor>) {
  const { x, y } = stand(pins);
  return (
    <>
      <Legs pins={pins} theme={theme} />
      <Circle cx={n(x)} cy={n(y - 1.6)} r={2} fill="#3c5a48" {...edge(theme)} />
      <Label x={x} y={y - 1.6} size={1.2} width={3.4} fill="#e8efe9">{part.value}</Label>
    </>
  );
}

function Above({ part, pins, theme }: DrawingProps<Thermistor>) {
  return (
    <>
      <FromAbove pins={pins} theme={theme}><Rect x={-2} y={-1} width={4} height={2} rx={1} fill="#3c5a48" {...edge(theme)} /></FromAbove>
      <Label {...middle(pins)} size={1.1} width={3.2} fill="#e8efe9">{part.value}</Label>
    </>
  );
}

export const thermistor: PartDefinition<Thermistor> = {
  pins: () => ['1', '2'],
  describe: ({ value }) => `${value} thermistor (temperature sensor)`,
  misfit: (_, pins) => legsWithin3(pins),
  footprint: (_, pins) => ({ boxes: long(pins, 4, 2), raised: true }),
  Front,
  Above,
  loose: () => looseStanding(2),
  ask: '(1, 2): a bead temperature sensor, legs 1 to 3 holes apart, either way round. value like "10k NTC". It needs a fixed resistor beside it to make a voltage.',
  read: ({ value }) => ({ kind: 'thermistor', value: value ?? '' }),
};
