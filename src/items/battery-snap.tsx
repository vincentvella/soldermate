import { Circle, Path, Rect } from '#svg';
import { edge } from '../theme.js';
import { BLACK, STEEL, type ItemDefinition } from './define.js';

/** The clip that presses onto a 9V battery, without the battery. */
export type BatterySnap = { kind: 'battery-snap' };

export const batterySnap: ItemDefinition<BatterySnap> = {
  describe: () => '9V battery snap',
  size: () => [46, 14],
  Art: ({ theme }) => (
    <>
      <Path d="M25 5C33 5 35 2.5 45 2.5" stroke="#d23b33" strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <Path d="M25 9C33 9 35 11.5 45 11.5" stroke={theme.outline} strokeWidth={1.9} strokeLinecap="round" fill="none" />
      <Path d="M25 9C33 9 35 11.5 45 11.5" stroke={BLACK} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      <Rect width={26} height={14} rx={6} fill={BLACK} {...edge(theme)} />
      <Circle cx={6.6} cy={7} r={3.4} fill={STEEL} stroke="#6b7178" strokeWidth={0.8} />
      <Circle cx={19.4} cy={7} r={2.7} fill={STEEL} stroke="#6b7178" strokeWidth={0.4} />
      <Circle cx={19.4} cy={7} r={1.4} fill="#8b9198" />
    </>
  ),
};
