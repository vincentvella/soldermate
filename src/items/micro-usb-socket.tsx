import { Path, Rect } from '#svg';
import { edge } from '../theme.js';
import { STEEL, type ItemDefinition } from './define.js';

/** A micro USB socket to solder on a board, seen into its opening. */
export type MicroUsbSocket = { kind: 'micro-usb-socket' };

export const microUsbSocket: ItemDefinition<MicroUsbSocket> = {
  describe: () => 'micro USB socket',
  size: () => [8, 3.6],
  Art: ({ theme }) => (
    <>
      <Path d="M0.8 3.2V3.6M7.2 3.2V3.6" stroke={theme.lead} strokeWidth={0.8} />
      <Path d="M0.2 0.2H7.8V1.9L6.7 3.2H1.3L0.2 1.9Z" fill={STEEL} {...edge(theme)} />
      <Path d="M0.7 0.7H7.3V1.7L6.4 2.7H1.6L0.7 1.7Z" fill="#101113" />
      <Rect x={2} y={1.1} width={4} height={0.6} fill="#55595f" />
      <Path d="M2.4 1.75H2.7M3.1 1.75H3.4M3.85 1.75H4.15M4.6 1.75H4.9M5.3 1.75H5.6" stroke="#d8c590" strokeWidth={0.25} />
    </>
  ),
};
