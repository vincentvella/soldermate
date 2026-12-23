import { Circle, Path, Rect } from '#svg';
import { disc, middle, n } from '../geometry.js';
import { cutCircle, FromAbove, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { legsWithin3, looseStanding, oneOf, type DrawingProps, type PartDefinition } from './define.js';

const COLORS = { red: '#e23d36', green: '#35a853', blue: '#3b74e0', yellow: '#f0c02e', white: '#eef1f4' };
export type LedColor = keyof typeof COLORS;
/** Anode, cathode. */
export type Led = { kind: 'led'; color: LedColor };

function Front({ part, pins, theme }: DrawingProps<Led>) {
  const { x, y, facing } = stand(pins);
  const fill = COLORS[part.color];
  // The rim is cut flat on the cathode side, as on the real part.
  const rim = facing === 1 ? x - 2.95 : x - 2.5;
  return (
    <>
      <Legs pins={pins} theme={theme} />
      <Path d={`M${n(x - 2.5)} ${n(y - 0.9)}V${n(y - 4.3)}a2.5 2.5 0 0 1 5 0V${n(y - 0.9)}Z`} fill={fill} {...edge(theme)} />
      <Rect x={n(rim)} y={n(y - 1)} width={5.45} height={1} rx={0.2} fill={fill} {...edge(theme)} />
      <Path d={`M${n(x - 1.5)} ${n(y - 1.8)}V${n(y - 4.3)}a1.5 1.5 0 0 1 1 -1.4`} stroke="#ffffff" strokeWidth={0.5} strokeLinecap="round" fill="none" opacity={0.6} />
    </>
  );
}

function Above({ part, pins, theme }: DrawingProps<Led>) {
  return (
    <FromAbove pins={pins} theme={theme}>
      <Path d={cutCircle(2.9, 2.5)} fill={COLORS[part.color]} {...edge(theme)} />
      <Circle r={2.1} fill="#ffffff" opacity={0.25} />
    </FromAbove>
  );
}

export const led: PartDefinition<Led> = {
  pins: () => ['A', 'K'],
  describe: ({ color }) => `${color} LED`,
  misfit: (_, pins) => legsWithin3(pins),
  footprint: (_, pins) => ({ boxes: disc(middle(pins), 5), raised: false }),
  Front,
  Above,
  loose: () => looseStanding(2),
  ask: `(A anode, K cathode): legs 1 to 3 holes apart. color is ${Object.keys(COLORS).join(', ')}.`,
  read: ({ id, color }) => ({ kind: 'led', color: oneOf(color, Object.keys(COLORS) as LedColor[], `${id}'s color`) }),
};
