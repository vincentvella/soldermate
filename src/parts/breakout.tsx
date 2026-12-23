import { Rect } from '#svg';
import { middle, n, PITCH, quarterTurns, turnedBox, type Box } from '../geometry.js';
import { Label, Pad } from '../shapes.js';
import { edge } from '../theme.js';
import { inALine, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** Any small board with one row of pins: a sensor, a screen, a card reader. Seen from above with the row at the bottom, pins run left to right. */
export type Breakout = { kind: 'breakout'; name: string; /** 2 to 20, as printed on the board. */ pins: string[]; /** Millimetres, along the row and across it. A guess when left out. */ size?: [width: number, height: number] };

const sizeOf = ({ pins, size }: Breakout) => size ?? [Math.max(pins.length * PITCH + 2.5, 13), 15];
const body = (part: Breakout): Box => {
  const [w, h] = sizeOf(part);
  return { x: -w / 2, y: 1.5 - h, w, h };
};

function Drawing({ part, pins, theme }: DrawingProps<Breakout>) {
  const box = turnedBox(pins, body(part));
  const turn = quarterTurns(pins);
  const upright = turn % 2 === 0;
  // From the row of pins towards the rest of the board.
  const [dx, dy] = ([[0, -1], [1, 0], [0, 1], [-1, 0]] as const)[turn]!;
  const [along, deep] = sizeOf(part);
  const past = 5.6; // the pins and their names
  const name = { x: middle(pins).x + dx * (past + (deep - 1.5 - past) / 2), y: middle(pins).y + dy * (past + (deep - 1.5 - past) / 2) };
  return (
    <>
      <Rect x={n(box.x)} y={n(box.y)} width={n(box.w)} height={n(box.h)} rx={0.8} fill="#3b3f8f" {...edge(theme)} />
      {pins.map((p, i) => <Pad key={i} at={p} r={0.7} />)}
      {pins.map((p, i) => <Label key={i} x={p.x + dx * 3.1} y={p.y + dy * 3.1} size={1.4} width={4} fill="#ffffff" turn={upright ? -90 : undefined}>{part.pins[i]!}</Label>)}
      {deep > past + 3 && <Label {...name} size={1.9} width={along - 2} fill="#ffffff" turn={upright ? undefined : -90}>{part.name}</Label>}
    </>
  );
}

export const breakout: PartDefinition<Breakout> = {
  pins: (part) => part.pins,
  describe: ({ name, pins }) => `${name} board (${pins.join(', ')}: go by the printed names)`,
  misfit: (_, pins) => (inALine(pins) ? null : 'needs neighbouring holes in a straight line'),
  footprint: (part, pins) => ({ boxes: [turnedBox(pins, body(part))], raised: false }),
  Front: Drawing,
  loose(part) {
    const { pins } = looseStanding(part.pins.length);
    const box = turnedBox(pins, body(part));
    return { pins, view: { x: box.x - 0.4, y: box.y - 0.4, w: box.w + 0.8, h: box.h + 0.8 } };
  },
  ask: '(its own pin names): any small ready-made board with one row of pins, such as a sensor, screen, amplifier or card reader. value is its name; pins is its pin names in order, left to right, seen from above with the row at its lower edge; one neighbouring hole per pin in a straight line. The board reaches up from holes that run left to right, and down from holes that run right to left. size is "WxH" in mm, W along the row, or null for about 15mm deep. Sellers put the pins in different orders, so always tell the reader to match each printed name to its wire, not its position, and to stop if theirs differ.',
  read({ id, value, size, pins, holes }) {
    if (!pins || pins.length !== holes.length || pins.length < 2 || pins.length > 20 || pins.some((p) => !p.trim())) throw new Error(`${id} needs pins, its 2 to 20 pin names in order, with one hole for each`);
    const m = size?.match(/^(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/);
    if (size && !m) throw new Error(`${id}'s size must look like "20x15"`);
    const mm: [number, number] | null = m ? [Number(m[1]), Number(m[2])] : null;
    if (mm && (mm[0] < (pins.length - 1) * PITCH + 1 || mm[1] < 3 || Math.max(...mm) > 100)) throw new Error(`${id}'s size ${size} can't be right for a row of ${pins.length} pins`);
    return { kind: 'breakout', name: value ?? 'Breakout', pins, ...(mm && { size: mm }) };
  },
};
