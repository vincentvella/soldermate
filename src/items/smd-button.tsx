import { Circle, Path, Rect } from '#svg';
import { edge } from '../theme.js';
import { BLACK, type ItemDefinition } from './define.js';

/** A 12mm surface-mount push button, from above. The `button` part is the 6mm one with legs. */
export type SmdButton = { kind: 'smd-button' };

export const smdButton: ItemDefinition<SmdButton> = {
  describe: () => '12mm surface-mount button',
  size: () => [15, 12],
  Art: ({ theme }) => (
    <>
      <Path d="M0.2 3.5H14.8M0.2 8.5H14.8" stroke={theme.lead} strokeWidth={1.2} />
      <Rect x={1.5} width={12} height={12} rx={0.6} fill={BLACK} {...edge(theme)} />
      <Rect x={2.3} y={0.8} width={10.4} height={10.4} rx={0.8} fill="#b9bcc0" />
      {[3.7, 11.3].flatMap((x) => [2.2, 9.8].map((y) => <Circle key={`${x} ${y}`} cx={x} cy={y} r={0.6} fill={BLACK} />))}
      <Circle cx={7.5} cy={6} r={3.4} fill={BLACK} stroke="#55595f" strokeWidth={0.3} />
      <Circle cx={7.5} cy={6} r={1} fill="#0f0f10" />
    </>
  ),
};
