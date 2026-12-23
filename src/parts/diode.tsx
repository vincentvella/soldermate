import { Rect } from '#svg';
import { long } from '../geometry.js';
import { Lying } from '../shapes.js';
import { edge } from '../theme.js';
import { endsApart, looseLying, type DrawingProps, type PartDefinition } from './define.js';

/** Anode, cathode (the striped end). */
export type Diode = { kind: 'diode'; name: string };

const GLASS = { w: 4, h: 1.8, fill: '#d98a52', stripe: '#1b1b1b' };
const PLASTIC = { w: 5.2, h: 2.6, fill: '#262626', stripe: '#c3c5c8' };

function Drawing({ part, pins, theme }: DrawingProps<Diode>) {
  const { w, h, fill, stripe } = /1N4148|1N914|zener/i.test(part.name) ? GLASS : PLASTIC;
  return (
    <Lying pins={pins} theme={theme}>
      <Rect x={-w / 2} y={-h / 2} width={w} height={h} rx={0.35} fill={fill} {...edge(theme)} />
      <Rect x={w / 2 - 1.2} y={-h / 2} width={0.75} height={h} fill={stripe} />
    </Lying>
  );
}

export const diode: PartDefinition<Diode> = {
  pins: () => ['A', 'K'],
  describe: ({ name }) => `${name} diode`,
  misfit: (_, pins) => endsApart(pins),
  footprint: (_, pins) => ({ boxes: long(pins, 5.2, 2.4), raised: true }),
  Front: Drawing,
  loose: looseLying,
  ask: '(A anode, K cathode, the striped end): ends 3 to 12 holes apart. value is its name.',
  read: ({ value }) => ({ kind: 'diode', name: value ?? '' }),
};
