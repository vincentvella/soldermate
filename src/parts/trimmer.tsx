import { Circle, G, Path, Rect } from '#svg';
import { middle, n, quarterTurns, turnedBox } from '../geometry.js';
import { Label } from '../shapes.js';
import { edge } from '../theme.js';
import { inALine, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** A small potentiometer set with a screwdriver, the blue 25-turn kind. Pin 2 is the wiper. */
export type Trimmer = { kind: 'trimmer'; value: string };

/** From KiCad's Bourns 3296W footprint. */
const BODY = { x: -4.77, y: -2.42, w: 9.53, h: 4.83 };

function Drawing({ part, pins, theme }: DrawingProps<Trimmer>) {
  const { x, y } = middle(pins);
  const turn = quarterTurns(pins);
  return (
    <>
      <G transform={`translate(${n(x)} ${n(y)}) rotate(${turn * 90})`}>
        <Rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx={0.3} fill="#2f63bd" {...edge(theme)} />
        <Circle cx={3.5} cy={-1.1} r={1.05} fill="#d8b45a" />
        <Path d="M2.8 -1.1H4.2" stroke="#6b5420" strokeWidth={0.3} />
      </G>
      <Label x={x} y={y} size={1.6} width={4} fill="#ffffff" turn={turn % 2 ? -90 : undefined}>{part.value}</Label>
    </>
  );
}

export const trimmer: PartDefinition<Trimmer> = {
  pins: () => ['1', '2', '3'],
  describe: ({ value }) => `${value} trimmer potentiometer`,
  misfit: (_, pins) => (inALine(pins) ? null : 'needs three neighbouring holes in a straight line'),
  footprint: (_, pins) => ({ boxes: [turnedBox(pins, BODY)], raised: false }),
  Front: Drawing,
  loose() {
    const { pins } = looseStanding(3);
    return { pins, view: { x: middle(pins).x - 5.2, y: -2.8, w: 10.4, h: 5.6 } };
  },
  ask: '(1, 2, 3): a potentiometer set once with a screwdriver, 9.5 x 4.8mm, three neighbouring holes in a straight line; 2 is the wiper. value like "10k".',
  read: ({ value }) => ({ kind: 'trimmer', value: value ?? '' }),
};
