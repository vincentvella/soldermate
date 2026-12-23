import { G, Path, Rect } from '#svg';
import { middle, n, quarterTurns, turnedBox } from '../geometry.js';
import { Label, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { inALine, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/**
 * A SOT-23 part soldered to a small adapter board that stands on three pins. Pins are the chip's own 1, 2, 3 (gate, source,
 * drain on most MOSFETs). Adapters differ in which hole each comes out at, so test yours with a meter.
 */
export type Sot23Adapter = { kind: 'sot23-adapter'; name: string };

const BOARD = '#2f7d55';

function Front({ part, pins, theme }: DrawingProps<Sot23Adapter>) {
  const { x, y } = stand(pins);
  return (
    <>
      <Legs pins={pins} theme={theme} />
      <Rect x={n(x - 4)} y={n(y - 9)} width={8} height={9} rx={0.4} fill={BOARD} {...edge(theme)} />
      <Path d={`M${n(x - 1)} ${n(y - 3.6)}v1M${n(x + 1)} ${n(y - 3.6)}v1M${n(x)} ${n(y - 5.8)}v1`} stroke="#c3c7cc" strokeWidth={0.5} />
      <Rect x={n(x - 1.5)} y={n(y - 5)} width={3} height={1.5} rx={0.1} fill="#1f1f20" />
      <Label x={x} y={y - 7.4} size={1.3} width={7} fill="#ffffff">{part.name}</Label>
    </>
  );
}

function Above({ part, pins, theme }: DrawingProps<Sot23Adapter>) {
  const { x, y } = middle(pins);
  return (
    <G transform={`translate(${n(x)} ${n(y)}) rotate(${quarterTurns(pins) * 90})`}>
      <Rect x={-4} y={-1.25} width={8} height={2.5} rx={0.2} fill={BOARD} {...edge(theme)} />
      <Label x={0} y={0} size={1.3} width={7} fill="#ffffff">{part.name}</Label>
    </G>
  );
}

export const sot23Adapter: PartDefinition<Sot23Adapter> = {
  pins: () => ['1', '2', '3'],
  describe: ({ name }) => `${name} on a SOT-23 adapter`,
  misfit: (_, pins) => (inALine(pins) ? null : 'needs three neighbouring holes in a straight line'),
  // shortcut: no published size for a 3-pin SIP adapter, so this is typical; measure a real one before relying on tight gaps.
  footprint: (_, pins) => ({ boxes: [turnedBox(pins, { x: -4, y: -1.25, w: 8, h: 2.5 })], raised: false }),
  Front,
  Above,
  loose: () => looseStanding(3, 8, 9),
  ask: '(1, 2, 3): a SOT-23 part on an adapter board, in three neighbouring holes in a straight line. value is the part\'s name. Pins are the SOT-23\'s own numbers (gate, source, drain on most MOSFETs). Adapters differ, so tell the builder to find which pin is which with a meter first.',
  read: ({ value }) => ({ kind: 'sot23-adapter', name: value ?? '' }),
};
