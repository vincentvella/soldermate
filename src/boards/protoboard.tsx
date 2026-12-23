import { Circle, Path, Rect } from '#svg';
import { n, PITCH, type Point } from '../geometry.js';
import { dots, EdgeNames, upTo, type Hole, type Surface } from './define.js';

/** A board to solder on whose holes are already joined in strips. All distances are in holes. */
type Layout = {
  columns: number;
  /** From the top one down, lettered from the bottom up. In `holes`, a dot is a place without one; left out, every column has one. */
  rows: { at: number; holes?: string; /** Joined down the column to the other rows with this name, instead of along the row. */ down?: string }[];
  top: number;
  bottom: number;
  /** Extra board at the left and right. */
  side?: number;
  mounting: (Point & { d: number })[];
  /** Joined pairs that sit between the grid's holes. Drawn, but they can't be used in a guide. */
  spare?: Point[];
  about: string;
};

const row = (at: number, holes: string) => ({ at, holes });
const strips = (from: number, down: string) => [0, 1, 2, 3].map((i) => ({ at: from + i, down }));

/** To add a board, describe it here. */
export const PROTOBOARDS = {
  '4x4 strips': {
    columns: 4,
    rows: [row(0, '1111'), row(1, '1111'), row(2, '1111'), row(3, '1111')],
    top: -2.75,
    bottom: 4.2,
    mounting: [{ x: 2.5, y: -1.5, d: 1.25 }],
    about: 'The 4 holes of each row are joined to each other.',
  },
  '7x7 strips': {
    columns: 7,
    rows: [row(0, '111.111'), row(1, '111.111'), row(2, '11...11'), row(3, '11...11'), row(4, '11...11'), row(5, '111.111'), row(6, '111.111')],
    top: -1,
    bottom: 7,
    mounting: [{ x: 4, y: 3, d: 1.4 }],
    about: 'In each row the holes left of the middle are joined to each other, and so are the ones right of it. The middle has a screw hole: rows a, b, f and g have columns 1-3 and 5-7, and rows c, d and e only 1-2 and 6-7.',
  },
  'solderable breadboard': {
    columns: 37,
    rows: [{ at: -2 }, ...strips(0, 'upper'), { at: 4.5 }, ...strips(6, 'lower'), { at: 11 }],
    top: -3.5,
    bottom: 12.5,
    side: 3,
    mounting: [-1.5, 39.5].flatMap((x) => [-2, 11].map((y) => ({ x, y, d: 1.2 }))),
    spare: upTo(10).flatMap((i) => [-1.5, 38.5].map((x) => ({ x, y: i - 1 }))),
    about: `Three long strips are joined along their whole length: row k at the top, row f in the middle and row a at the bottom. Use them for power and ground. In each column g-j are joined to each other, and b-e are joined to each other. Rows e and g are 3 holes apart, so a DIP chip or a button fits across the middle, with pin 1 of an 8-pin chip at e5: ["e5","e6","e7","e8","g8","g7","g6","g5"]. Rows j to k and b to a are 2 holes apart; f sits halfway between e and g.`,
  },
} satisfies Record<string, Layout>;
export type ProtoboardName = keyof typeof PROTOBOARDS;

export function protoboard(name: ProtoboardName): Surface {
  const { columns, rows, top, bottom, side = 0, mounting, spare = [] }: Layout = PROTOBOARDS[name];
  const width = (columns + 1 + 2 * side) * PITCH;
  const place = ({ x, y }: Point): Point => ({ x: (x + side) * PITCH, y: y * PITCH });
  const lettered = rows.map((r, i) => ({ ...r, name: String.fromCharCode(96 + rows.length - i), y: r.at * PITCH }));
  const holes = new Map<string, Hole>();
  for (const { name: letter, at, holes: there, down } of lettered) {
    let start = 1;
    for (const c of upTo(columns)) {
      if (there && there[c - 1] !== '1') start = c + 1;
      else holes.set(letter + c, { ...place({ x: c, y: at }), net: down ? `${down} ${c}` : `${letter} from ${start}` });
    }
  }
  const ends = new Map<string, { from: Point; to: Point }>();
  for (const hole of holes.values()) ends.set(hole.net, { from: ends.get(hole.net)?.from ?? hole, to: hole });
  const pairs = spare.map((p) => ({ from: place({ x: p.x - 0.5, y: p.y }), to: place({ x: p.x + 0.5, y: p.y }) }));
  const drilled = [...holes.values(), ...pairs.flatMap(({ from, to }) => [from, to])];

  return {
    width,
    top: top * PITCH,
    bottom: bottom * PITCH,
    find: (hole) => holes.get(hole) ?? null,
    Drawing({ theme, flipped }) {
      const turned = (p: Point): Point => (flipped ? { x: width - p.x, y: p.y } : p);
      const strip = [...ends.values(), ...pairs].map(({ from, to }) => `M${n(turned(from).x)} ${n(from.y)}L${n(turned(to).x)} ${n(to.y)}`).join('');
      const drill = dots(drilled.map(turned));
      return (
        <>
          <Rect x={0} y={n(top * PITCH)} width={n(width)} height={n((bottom - top) * PITCH)} rx={1.5} fill={theme.perf} stroke={theme.outline} strokeWidth={0.2} />
          <EdgeNames rows={lettered} columns={upTo(columns).map((c) => ({ name: String(c), x: turned(place({ x: c, y: 0 })).x }))} width={width} top={top * PITCH} bottom={bottom * PITCH} theme={theme} />
          {mounting.map(({ d, ...p }) => <Circle key={`${p.x} ${p.y}`} cx={n(turned(place(p)).x)} cy={n(place(p).y)} r={n((d * PITCH) / 2)} fill={theme.hole} />)}
          <Path d={strip} stroke={theme.pad} strokeWidth={1.9} strokeLinecap="round" fill="none" />
          <Path d={drill} stroke={theme.hole} strokeWidth={0.9} strokeLinecap="round" fill="none" />
        </>
      );
    },
  };
}
