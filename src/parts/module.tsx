import { G, Rect } from '#svg';
import { around, centre, n, PITCH, type Point } from '../geometry.js';
import type { ModuleDefinition } from '../modules/define.js';
import { fitModule, MODULES, type ModuleName } from '../modules/index.js';
import { Label, Pad } from '../shapes.js';
import { edge } from '../theme.js';
import { oneOf, type DrawingProps, type PartDefinition } from './define.js';

/** A ready-made board or panel part with fixed pin spacing; holes in the order of its pins in `MODULES`. */
export type Module = { kind: 'module'; name: ModuleName };

function bodyMiddle(pins: Point[], turn: number, { x: dx, y: dy }: Point = { x: 0, y: 0 }): Point {
  for (let i = 0; i < turn; i++) [dx, dy] = [-dy, dx];
  const { x, y } = centre(pins);
  return { x: x + dx, y: y + dy };
}

const footprint: PartDefinition<Module>['footprint'] = (part, pins) => {
  const { size: [w, h], pins: offsets, offset }: ModuleDefinition = MODULES[part.name];
  const turn = fitModule(offsets, pins)?.turn ?? 0;
  const at = bodyMiddle(pins, turn, offset);
  return { boxes: [turn % 2 ? around(at, h, w) : around(at, w, h)], raised: false };
};

function Drawing({ part, pins, theme }: DrawingProps<Module>) {
  const { pins: offsets, fill, offset, Art }: ModuleDefinition = MODULES[part.name];
  const box = footprint(part, pins).boxes[0]!;
  const { turn, mirrored } = fitModule(offsets, pins) ?? { turn: 0, mirrored: false };
  const body = bodyMiddle(pins, turn, offset);
  // Names sit just inside their pin: beside it when the pins are in columns, above or below when they are in rows. Two full rows
  // of them only fit sideways.
  const oneRow = offsets.every((p) => p.y === offsets[0]!.y);
  const beside = (turn % 2 === 0) !== oneRow;
  const sideways = !beside && !oneRow;
  const inward = beside ? { x: 2.1, y: 0 } : { x: 0, y: sideways ? 2.1 : 1.6 };
  return (
    <>
      <Rect x={n(box.x)} y={n(box.y)} width={box.w} height={box.h} rx={1} fill={fill} {...edge(theme)} />
      <G transform={`translate(${n(body.x)} ${n(body.y)}) rotate(${turn * 90})${mirrored ? ' scale(-1 1)' : ''}`}><Art /></G>
      {pins.map((p, i) => (
        <G key={i}>
          <Pad at={p} r={0.7} />
          <Label x={p.x + Math.sign(body.x - p.x) * inward.x} y={p.y + Math.sign(body.y - p.y) * inward.y} size={1.2} width={2.3} fill="#ffffff" turn={sideways ? -90 : undefined}>{offsets[i]!.name}</Label>
        </G>
      ))}
    </>
  );
}

export const module: PartDefinition<Module> = {
  pins: ({ name }) => MODULES[name].pins.map((p) => p.name),
  describe: ({ name }) => name,
  misfit({ name }, pins) {
    const offsets = MODULES[name].pins;
    const fit = fitModule(offsets, pins);
    if (!fit) return `needs its pins spaced as on the real part: ${offsets.map((p) => `${p.name} at (${p.x}, ${p.y})`).join(', ')}, counting holes right and down`;
    return fit.mirrored ? 'is mirrored; seen from above its pins run the other way round' : null;
  },
  footprint,
  Front: Drawing,
  loose(part) {
    const pins = MODULES[part.name].pins.map((p) => ({ x: p.x * PITCH, y: p.y * PITCH }));
    const { x, y, w, h } = footprint(part, pins).boxes[0]!;
    return { pins, view: { x: x - 2, y: y - 2, w: w + 4, h: h + 4 } };
  },
  read: ({ id, value }) => ({ kind: 'module', name: oneOf(value, Object.keys(MODULES) as ModuleName[], `${id}'s module`) }),
};
