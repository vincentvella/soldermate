import { Rect } from '#svg';
import { long, middle, n } from '../geometry.js';
import { FromAbove, Label, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { legsWithin3, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** A fuse that resets itself when it cools (PTC). Two interchangeable legs. */
export type Polyfuse = { kind: 'polyfuse'; value: string };

function Front({ part, pins, theme }: DrawingProps<Polyfuse>) {
  const { x, y } = stand(pins);
  return (
    <>
      <Legs pins={pins} theme={theme} />
      <Rect x={n(x - 3.2)} y={n(y - 5.6)} width={6.4} height={5.6} rx={1.2} fill="#e0b13c" {...edge(theme)} />
      <Label x={x} y={y - 2.8} size={1.5} width={5.4} fill="#3b2a05">{part.value}</Label>
    </>
  );
}

function Above({ part, pins, theme }: DrawingProps<Polyfuse>) {
  return (
    <>
      <FromAbove pins={pins} theme={theme}><Rect x={-3.7} y={-1.55} width={7.4} height={3.1} rx={0.8} fill="#e0b13c" {...edge(theme)} /></FromAbove>
      <Label {...middle(pins)} size={1.4} width={6} fill="#3b2a05">{part.value}</Label>
    </>
  );
}

export const polyfuse: PartDefinition<Polyfuse> = {
  pins: () => ['1', '2'],
  describe: ({ value }) => `${value} resettable fuse (PTC)`,
  misfit: (_, pins) => legsWithin3(pins),
  footprint: (_, pins) => ({ boxes: long(pins, 7.4, 3.1), raised: false }),
  Front,
  Above,
  loose: () => looseStanding(2, 6.6),
  ask: '(1, 2): a flat 7.4 x 3.1mm fuse that resets itself, legs usually 2 holes apart, either way round. value is the current it holds, like "500mA". Put it first in the supply\'s + side.',
  read: ({ value }) => ({ kind: 'polyfuse', value: value ?? '' }),
};
