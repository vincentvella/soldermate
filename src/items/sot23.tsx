import { Path, Rect } from '#svg';
import { Label } from '../shapes.js';
import { BLACK, type ItemDefinition } from './define.js';

/** A bare SOT-23 chip, from above. For one on an adapter board, use the `sot23-adapter` part. */
export type Sot23 = { kind: 'sot23'; name: string };

export const sot23: ItemDefinition<Sot23> = {
  describe: ({ name }) => `${name} (SOT-23)`,
  size: () => [3.2, 2.8],
  Art: ({ item, theme }) => (
    <>
      <Path d="M0.65 2.7V1.9M2.55 2.7V1.9M1.6 0.1V0.9" stroke={theme.lead} strokeWidth={0.45} />
      <Rect x={0.1} y={0.7} width={3} height={1.4} rx={0.1} fill={BLACK} stroke={theme.outline} strokeWidth={0.05} />
      <Label x={1.6} y={1.4} size={0.65} width={2.7} fill="#d6d6d6">{item.name}</Label>
    </>
  ),
};
