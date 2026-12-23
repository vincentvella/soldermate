import { Path } from '#svg';
import { around, middle, n } from '../geometry.js';
import { FromAbove, Label, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { inARow, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** TO-92, left to right with the flat side facing you. Which leg is the base depends on the part: check its datasheet. */
export type Transistor = { kind: 'transistor'; name: string };

function Front({ part, pins, theme }: DrawingProps<Transistor>) {
  const { x, y, facing } = stand(pins);
  return (
    <>
      <Legs pins={pins} theme={theme} spread={0.5} />
      <Path d={`M${n(x - 2.3)} ${n(y)}V${n(y - 3.7)}l0.6 -0.7h3.4l0.6 0.7V${n(y)}Z`} fill="#2a2a2a" {...edge(theme)} />
      {/* Seen from behind there is no flat side, so no printing. */}
      {facing === 1 && <Label x={x} y={y - 1.9} size={1.2} width={4} fill="#d6d6d6">{part.name}</Label>}
    </>
  );
}

/** The flat side is at the bottom when pin 1 is on the left. */
function Above({ part, pins, theme }: DrawingProps<Transistor>) {
  return (
    <>
      <FromAbove pins={pins} theme={theme}>
        <Path d="M-2.2 1.3H2.2A2.6 2.6 0 1 0 -2.2 1.3Z" fill="#2a2a2a" {...edge(theme)} />
      </FromAbove>
      <Label {...middle(pins)} size={1.1} width={3.8} fill="#d6d6d6">{part.name}</Label>
    </>
  );
}

export const transistor: PartDefinition<Transistor> = {
  pins: () => ['1', '2', '3'],
  describe: ({ name }) => `${name} transistor`,
  misfit: (_, pins) => (inARow(pins) ? null : 'needs three neighbouring holes in one row'),
  footprint: (_, pins) => ({ boxes: [around(middle(pins), 4.6, 3.6)], raised: false }),
  Front,
  Above,
  loose: () => looseStanding(3),
  ask: '(1, 2, 3): any TO-92 part, including sensors, in three neighbouring holes of one row, pin 1 first; left to right the flat side faces the viewer. value is its name.',
  read: ({ value }) => ({ kind: 'transistor', name: value ?? '' }),
};
