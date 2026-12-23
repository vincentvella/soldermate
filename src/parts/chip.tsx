import { Circle, G, Path, Rect } from '#svg';
import { around, centre, n, PITCH, type Point } from '../geometry.js';
import { fitModule, type ModulePin } from '../modules/define.js';
import { Label, Line } from '../shapes.js';
import { edge } from '../theme.js';
import type { DrawingProps, PartDefinition } from './define.js';

/** A DIP chip with its rows 7.62mm apart. Pin 1 is by the dot; the numbers run down that side and back up the other. */
export type Chip = { kind: 'chip'; name: string; /** 4 to 28, even. */ pins: number };

/** Seen from above with the notch at the top. */
const offsets = (count: number): ModulePin[] =>
  Array.from({ length: count }, (_, i) => (i < count / 2 ? { name: String(i + 1), x: 0, y: i } : { name: String(i + 1), x: 3, y: count - 1 - i }));
const turnOf = (part: Chip, pins: Point[]) => fitModule(offsets(part.pins), pins)?.turn ?? 0;

function Drawing({ part, pins, theme }: DrawingProps<Chip>) {
  const { x, y } = centre(pins);
  const turn = turnOf(part, pins);
  const length = (part.pins / 2) * PITCH;
  const top = -length / 2;
  const across = turn % 2 === 0;
  return (
    <>
      {pins.map((p, i) => <Line key={i} from={p} to={across ? { x, y: p.y } : { x: p.x, y }} color={theme.lead} width={0.9} />)}
      <G transform={`translate(${n(x)} ${n(y)}) rotate(${turn * 90})`}>
        <Rect x={-3.2} y={n(top)} width={6.4} height={n(length)} rx={0.4} fill="#26282b" {...edge(theme)} />
        <Path d={`M-0.9 ${n(top)}a0.9 0.9 0 0 0 1.8 0Z`} fill="#55595f" />
        <Circle cx={-2.2} cy={n(top + 1.2)} r={0.45} fill="#d6d6d6" />
      </G>
      {/* Along the body, and never upside down. */}
      <Label x={x} y={y} size={1.7} width={length - 3.4} fill="#d6d6d6" turn={across ? -90 : 0}>{part.name}</Label>
    </>
  );
}

export const chip: PartDefinition<Chip> = {
  pins: (part) => Array.from({ length: part.pins }, (_, i) => String(i + 1)),
  describe: ({ name, pins }) => `${name} chip (${pins} pins)`,
  misfit(part, pins) {
    if (part.pins % 2 || part.pins < 4 || part.pins > 28) return 'needs an even number of pins, 4 to 28';
    const fit = fitModule(offsets(part.pins), pins);
    if (!fit) return 'needs two straight rows of neighbouring holes, 3 holes apart, numbered down one side and back up the other';
    return fit.mirrored ? 'is mirrored; seen from above its pins are numbered anticlockwise' : null;
  },
  footprint(part, pins) {
    const length = (part.pins / 2) * PITCH;
    return { boxes: [turnOf(part, pins) % 2 ? around(centre(pins), length, 6.4) : around(centre(pins), 6.4, length)], raised: false };
  },
  Front: Drawing,
  loose(part) {
    const pins = offsets(part.pins).map((p) => ({ x: p.x * PITCH, y: p.y * PITCH }));
    return { pins, view: { x: -1, y: -1.8, w: 3 * PITCH + 2, h: (part.pins / 2) * PITCH + 1.1 } };
  },
  ask: '(1, 2, 3...): a DIP chip, value its name; give every pin a hole, in number order. Seen from above the numbers run anticlockwise from the notch, in two rows 3 holes apart. On a breadboard it crosses the gap: 8 pins with pin 1 at e5 are ["e5","e6","e7","e8","f8","f7","f6","f5"].',
  read: ({ value, holes }) => ({ kind: 'chip', name: value ?? '', pins: holes.length }),
};
