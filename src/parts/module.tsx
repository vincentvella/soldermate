import { G, Rect } from '#svg';
import { around, centre, n, PITCH } from '../geometry.js';
import { fitModule, MODULES, type ModuleName } from '../modules/index.js';
import { Label, Pad } from '../shapes.js';
import { edge } from '../theme.js';
import { oneOf, type DrawingProps, type PartDefinition } from './define.js';

/** A ready-made board or panel part with fixed pin spacing; holes in the order of its pins in `MODULES`. */
export type Module = { kind: 'module'; name: ModuleName };

const footprint: PartDefinition<Module>['footprint'] = (part, pins) => {
  const { size: [w, h], pins: offsets } = MODULES[part.name];
  const turned = (fitModule(offsets, pins)?.turn ?? 0) % 2 === 1;
  return { boxes: [turned ? around(centre(pins), h, w) : around(centre(pins), w, h)], raised: false };
};

function Drawing({ part, pins, theme }: DrawingProps<Module>) {
  const { pins: offsets, fill, Art } = MODULES[part.name];
  const box = footprint(part, pins).boxes[0]!;
  const { x, y } = centre(pins);
  const { turn, mirrored } = fitModule(offsets, pins) ?? { turn: 0, mirrored: false };
  // Names sit just inside their pin, along whichever axis the pin rows face.
  const inward = turn % 2 === 0 ? { x: 2.1, y: 0 } : { x: 0, y: 1.6 };
  return (
    <>
      <Rect x={n(box.x)} y={n(box.y)} width={box.w} height={box.h} rx={1} fill={fill} {...edge(theme)} />
      <G transform={`translate(${n(x)} ${n(y)}) rotate(${turn * 90})${mirrored ? ' scale(-1 1)' : ''}`}><Art /></G>
      {pins.map((p, i) => (
        <G key={i}>
          <Pad at={p} r={0.7} />
          <Label x={p.x + Math.sign(x - p.x) * inward.x} y={p.y + Math.sign(y - p.y) * inward.y} size={1.2} width={2.3} fill="#ffffff">{offsets[i]!.name}</Label>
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
