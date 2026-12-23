import { Circle, G, Path, Rect } from '#svg';
import { middle, n, quarterTurns, turnedBox } from '../geometry.js';
import { Label, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { inALine, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** TO-220, left to right with the printing facing you and the metal tab behind. For most MOSFETs: gate, drain, source. Check its datasheet. */
export type PowerTransistor = { kind: 'power-transistor'; name: string };

function Front({ part, pins, theme }: DrawingProps<PowerTransistor>) {
  const { x, y, facing } = stand(pins);
  return (
    <>
      <Legs pins={pins} theme={theme} />
      <Path d={`M${n(x - 5)} ${n(y - 8.8)}h10v-6h-10Z`} fill="#b9bcc0" {...edge(theme)} />
      <Circle cx={n(x)} cy={n(y - 12)} r={1.8} fill={theme.board} {...edge(theme)} />
      <Rect x={n(x - 5)} y={n(y - 9)} width={10} height={9} rx={0.3} fill={facing === 1 ? '#2a2a2a' : '#b9bcc0'} {...edge(theme)} />
      {facing === 1 && <Label x={x} y={y - 4.8} size={1.9} width={8.6} fill="#d6d6d6">{part.name}</Label>}
    </>
  );
}

function Above({ part, pins, theme }: DrawingProps<PowerTransistor>) {
  const { x, y } = middle(pins);
  return (
    <G transform={`translate(${n(x)} ${n(y)}) rotate(${quarterTurns(pins) * 90})`}>
      <Rect x={-5} y={-3.15} width={10} height={4.4} rx={0.2} fill="#2a2a2a" {...edge(theme)} />
      <Rect x={-5} y={-3.15} width={10} height={1.27} fill="#b9bcc0" {...edge(theme)} />
      <Label x={0} y={-0.4} size={1.5} width={9} fill="#d6d6d6">{part.name}</Label>
    </G>
  );
}

export const powerTransistor: PartDefinition<PowerTransistor> = {
  pins: () => ['1', '2', '3'],
  describe: ({ name }) => `${name} (TO-220, with a metal tab)`,
  misfit: (_, pins) => (inALine(pins) ? null : 'needs three neighbouring holes in a straight line'),
  // From KiCad's TO-220-3 footprint: the tab side reaches further back than the front.
  footprint: (_, pins) => ({ boxes: [turnedBox(pins, { x: -5, y: -3.15, w: 10, h: 4.4 })], raised: false }),
  Front,
  Above,
  loose: () => looseStanding(3, 10, 14.8),
  ask: '(1, 2, 3): any TO-220 part, in three neighbouring holes in a straight line; left to right the printing faces the viewer and the metal tab is behind. value is its name. Most MOSFETs are gate, drain, source, and the tab is joined to pin 2.',
  read: ({ value }) => ({ kind: 'power-transistor', name: value ?? '' }),
};
