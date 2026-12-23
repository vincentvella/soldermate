import { Circle, Rect } from '#svg';
import { around, middle, n, PITCH, type Point } from '../geometry.js';
import { ROWS } from '../boards/breadboard.js';
import { Line } from '../shapes.js';
import { edge } from '../theme.js';
import type { DrawingProps, PartDefinition } from './define.js';

/** 6mm push button across the gap: f and e of one column, then f and e two columns right. Each column's pair is always joined; pressing joins the two pairs. */
export type Button = { kind: 'button' };

function Drawing({ pins, theme }: DrawingProps<Button>) {
  const { x, y } = middle(pins);
  return (
    <>
      {pins.map((p, i) => <Line key={i} from={p} to={{ x: p.x, y }} color={theme.lead} width={0.7} />)}
      <Rect x={n(x - 3)} y={n(y - 3)} width={6} height={6} rx={0.4} fill="#2f2f31" {...edge(theme)} />
      <Rect x={n(x - 2.5)} y={n(y - 2.5)} width={5} height={5} rx={0.3} fill="#b9bcc0" />
      <Circle cx={n(x)} cy={n(y)} r={1.75} fill="#1f1f20" />
    </>
  );
}

export const button: PartDefinition<Button> = {
  pins: () => ['1', '1', '2', '2'],
  describe: () => 'push button',
  misfit(_, pins, onBreadboard) {
    const [a, b, c, d] = pins as [Point, Point, Point, Point];
    const shape = a.x === b.x && c.x === d.x && a.y === c.y && b.y === d.y && Math.abs(b.y - a.y - 3 * PITCH) < 0.01 && Math.abs(c.x - a.x - 2 * PITCH) < 0.01;
    if (onBreadboard) return shape && a.y === ROWS.f! * PITCH ? null : 'must cross the gap: f and e of one column, then f and e two columns to the right';
    return shape ? null : 'needs a hole, the hole 3 rows below it, then the same two holes 2 columns to the right';
  },
  footprint: (_, pins) => ({ boxes: [around(middle(pins), 6)], raised: false }),
  Front: Drawing,
  loose() {
    const [w, h] = [2 * PITCH, 3 * PITCH];
    return { pins: [{ x: 0, y: 0 }, { x: 0, y: h }, { x: w, y: 0 }, { x: w, y: h }], view: { x: -0.6, y: -0.6, w: w + 1.2, h: h + 1.2 } };
  },
  ask: '(pins 1, 1, 2, 2): pressing joins pin 1 to pin 2.',
  read: () => ({ kind: 'button' }),
};
