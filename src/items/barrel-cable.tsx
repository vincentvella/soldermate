import { Path, Rect } from '#svg';
import { edge } from '../theme.js';
import { BLACK, STEEL, type ItemDefinition } from './define.js';

/** A power lead with a right-angle barrel plug. What is on its other end varies, so that is left out. */
export type BarrelCable = { kind: 'barrel-cable' };

export const barrelCable: ItemDefinition<BarrelCable> = {
  describe: () => 'barrel plug cable',
  size: () => [44, 21],
  Art: ({ theme }) => (
    <>
      <Path d="M12 5C24 5 24 16 43 16" stroke={theme.outline} strokeWidth={3} fill="none" />
      <Path d="M12 5C24 5 24 16 43 16" stroke={BLACK} strokeWidth={2.4} fill="none" />
      <Rect width={14} height={10} rx={2} fill="#3a3d42" {...edge(theme)} />
      <Rect x={3} y={10} width={6} height={10.6} rx={0.6} fill={STEEL} {...edge(theme)} />
      <Rect x={3} y={18.6} width={6} height={2} fill={BLACK} />
    </>
  ),
};
