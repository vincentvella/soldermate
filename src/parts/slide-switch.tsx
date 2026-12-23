import { G, Rect } from '#svg';
import { middle, n, quarterTurns, turnedBox } from '../geometry.js';
import { edge } from '../theme.js';
import { inALine, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** A small 3-pin slide switch: the middle pin is joined to whichever end the knob is at. */
export type SlideSwitch = { kind: 'slide-switch' };

// shortcut: the usual SS12D00 size, not checked against a datasheet; measure one before relying on a tight fit.
const BODY = { x: -4.3, y: -1.9, w: 8.6, h: 3.8 };

function Drawing({ pins, theme }: DrawingProps<SlideSwitch>) {
  const { x, y } = middle(pins);
  return (
    <G transform={`translate(${n(x)} ${n(y)}) rotate(${quarterTurns(pins) * 90})`}>
      <Rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx={0.3} fill="#b9bcc0" {...edge(theme)} />
      <Rect x={-2.2} y={-0.9} width={4.4} height={1.8} fill="#1b1c1e" />
      <Rect x={-2.2} y={-0.9} width={2} height={1.8} fill="#4a4d52" />
    </G>
  );
}

export const slideSwitch: PartDefinition<SlideSwitch> = {
  pins: () => ['1', 'C', '3'],
  describe: () => 'slide switch (3 pins)',
  misfit: (_, pins) => (inALine(pins) ? null : 'needs three neighbouring holes in a straight line'),
  footprint: (_, pins) => ({ boxes: [turnedBox(pins, BODY)], raised: false }),
  Front: Drawing,
  loose() {
    const { pins } = looseStanding(3);
    return { pins, view: { x: middle(pins).x - 4.7, y: -2.3, w: 9.4, h: 4.6 } };
  },
  ask: '(1, C, 3): 8.6 x 3.8mm, three neighbouring holes in a straight line. C, in the middle, is joined to 1 or to 3 depending on the knob. Only for small currents, up to about 300mA.',
  read: () => ({ kind: 'slide-switch' }),
};
