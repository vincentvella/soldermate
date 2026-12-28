import { Path } from '#svg';
import { edge } from '../theme.js';
import { hole, STEEL, type ItemDefinition } from './define.js';

/** A flat washer, from above. */
export type Washer = { kind: 'washer'; /** Of the screw it fits, in mm. */ diameter: number };

export const washer: ItemDefinition<Washer> = {
  describe: ({ diameter }) => `M${diameter} washer`,
  size: ({ diameter }) => [diameter * 2.5, diameter * 2.5],
  Art({ item: { diameter: d }, theme }) {
    const middle = d * 1.25;
    return <Path d={hole(middle, middle, middle) + hole(middle, middle, d * 0.55)} fillRule="evenodd" fill={STEEL} {...edge(theme)} />;
  },
};
