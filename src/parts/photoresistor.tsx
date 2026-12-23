import { Circle, G, Path } from '#svg';
import { disc, middle, n } from '../geometry.js';
import { FromAbove, Legs, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { legsWithin3, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** A light sensor (LDR). Two interchangeable legs. */
export type Photoresistor = { kind: 'photoresistor' };

function Face({ theme }: Pick<DrawingProps<Photoresistor>, 'theme'>) {
  return (
    <>
      <Circle r={2.5} fill="#e9dcc3" {...edge(theme)} />
      <Path d="M-1.6 -1.2H1.4V-0.4H-1.4V0.4H1.4V1.2H-1.6" stroke="#b5472f" strokeWidth={0.35} strokeLinecap="round" fill="none" />
    </>
  );
}

export const photoresistor: PartDefinition<Photoresistor> = {
  pins: () => ['1', '2'],
  describe: () => 'photoresistor (light sensor)',
  misfit: (_, pins) => legsWithin3(pins),
  footprint: (_, pins) => ({ boxes: disc(middle(pins), 5), raised: false }),
  Front({ pins, theme }) {
    const { x, y } = stand(pins);
    return (
      <>
        <Legs pins={pins} theme={theme} />
        <G transform={`translate(${n(x)} ${n(y - 2.2)})`}><Face theme={theme} /></G>
      </>
    );
  },
  Above: ({ pins, theme }) => <FromAbove pins={pins} theme={theme}><Face theme={theme} /></FromAbove>,
  loose: () => looseStanding(2),
  ask: '(1, 2): a 5mm round light sensor (LDR), legs 1 to 3 holes apart, either way round. Its resistance falls in light, so it needs a fixed resistor beside it to make a voltage.',
  read: () => ({ kind: 'photoresistor' }),
};
