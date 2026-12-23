import { n } from '../geometry.js';
import { Cable, WIRES, type WireColor } from '../shapes.js';
import { looseLying, oneOf, type DrawingProps, type PartDefinition } from './define.js';

/** Two interchangeable ends. `under` runs it beneath a perfboard, soldered to pads that already hold a leg. */
export type Wire = { kind: 'wire'; color: WireColor; under?: boolean };

function Drawing({ part, pins, theme }: DrawingProps<Wire>) {
  return <Cable d={`M${pins.map((p) => `${n(p.x)} ${n(p.y)}`).join('L')}`} color={part.color} theme={theme} />;
}

export const wire: PartDefinition<Wire> = {
  pins: () => ['1', '2'],
  describe: ({ color, under }) => (under ? `${color} insulated wire` : `${color} jumper wire`),
  misfit: () => null,
  footprint: () => ({ boxes: [], raised: true }),
  Front: Drawing,
  loose: looseLying,
  ask: `(color ${Object.keys(WIRES).join(', ')}): two holes, or one hole and an off-board label.`,
  // A model asks for the two kinds of wire by different names.
  read: ({ id, kind, color }) => ({ kind: 'wire', color: oneOf(color, Object.keys(WIRES) as WireColor[], `${id}'s color`), ...(kind === 'underwire' ? { under: true } : {}) }),
};
