import { Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

const CELLS = Array.from({ length: 32 }, (_, i) => ({ x: 11.5 + (i % 16) * 3.65, y: i < 16 ? 14.5 : 21 }));

/** The usual 80 × 36mm module, wired directly rather than through an I2C backpack. */
export const lcd1602: DeviceDefinition = {
  pads: row(['VSS', 'VDD', 'V0', 'RS', 'RW', 'E', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'A', 'K'], 8, 2.54, 2.2),
  size: [80, 36],
  names: 6.2,
  sideways: true,
  ink: '#ffffff',
  about: 'A 16x2 character LCD. VSS is ground, VDD 5V, V0 contrast, A and K the backlight.',
  Art: () => (
    <>
      <Rect width={80} height={36} rx={0.8} fill="#2f7d55" {...rim} />
      <Rect x={4.5} y={9} width={71} height={24} rx={0.8} fill="#1b1c1e" {...rim} />
      <Rect x={8} y={12.5} width={64} height={15.5} rx={0.6} fill="#2b55c4" />
      {CELLS.map(({ x, y }) => <Rect key={`${x},${y}`} x={x - 1.4} y={y - 0.7} width={2.9} height={5} fill="#4168d3" />)}
    </>
  ),
};
