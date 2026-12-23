import { Circle, G, Path, Rect } from '#svg';
import { disc, middle, n } from '../geometry.js';
import { cutCircle, FromAbove, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { inARow, looseStanding, oneOf, type DrawingProps, type PartDefinition } from './define.js';

const COMMONS = ['cathode', 'anode'] as const;
/** Red, common (the longest leg), green, blue. Some makers swap green and blue. */
export type RgbLed = { kind: 'rgb-led'; common: (typeof COMMONS)[number] };

/** The three colours showing through the lens. */
const Chips = () => (
  <>
    <Circle cx={-1} r={0.65} fill="#e23d36" />
    <Circle cx={0.1} cy={-0.7} r={0.65} fill="#35a853" />
    <Circle cx={1} cy={0.2} r={0.65} fill="#3b74e0" />
  </>
);

function Front({ pins, theme }: DrawingProps<RgbLed>) {
  const { x, y, facing } = stand(pins);
  return (
    <>
      <Legs pins={pins} theme={theme} spread={0.5} />
      <Path d={`M${n(x - 2.5)} ${n(y - 0.9)}V${n(y - 4.3)}a2.5 2.5 0 0 1 5 0V${n(y - 0.9)}Z`} fill="#eef1f4" {...edge(theme)} />
      <Rect x={n(x - 2.95)} y={n(y - 1)} width={5.9} height={1} rx={0.2} fill="#eef1f4" {...edge(theme)} />
      <G transform={`translate(${n(x)} ${n(y - 3.6)}) scale(${facing} 1)`}><Chips /></G>
    </>
  );
}

function Above({ pins, theme }: DrawingProps<RgbLed>) {
  return (
    <FromAbove pins={pins} theme={theme}>
      {/* The flat is beside the red leg. */}
      <Path d={cutCircle(2.9, 2.5)} transform="rotate(180)" fill="#eef1f4" {...edge(theme)} />
      <Chips />
    </FromAbove>
  );
}

export const rgbLed: PartDefinition<RgbLed> = {
  pins: () => ['R', 'C', 'G', 'B'],
  describe: ({ common }) => `RGB LED (4 legs, common ${common})`,
  misfit: (_, pins) => (inARow(pins) ? null : 'needs four neighbouring holes in one row'),
  footprint: (_, pins) => ({ boxes: disc(middle(pins), 5.8), raised: false }),
  Front,
  Above,
  loose: () => looseStanding(4, 9),
  ask: '(R red, C common, G green, B blue): a 5mm LED with 4 legs, in four neighbouring holes of one row; C is the longest leg. value is cathode (C goes to ground) or anode (C goes to +). Each colour needs its own resistor. Makers differ on which end is green or blue, so have the reader test each leg first.',
  read: ({ id, value }) => ({ kind: 'rgb-led', common: oneOf(value, COMMONS, `${id}'s value`) }),
};
