import { Rect } from '#svg';
import { column, type ModuleDefinition } from './define.js';

/** Pin positions from Seeed's own KiCad footprint. USB at the top. */
export const xiaoEsp32c6: ModuleDefinition = {
  pins: [...column(['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6'], 0), ...column(['5V', 'GND', '3V3', 'D10', 'D9', 'D8', 'D7'], 6)],
  size: [17.8, 21],
  fill: '#23262b',
  Art: () => (
    <>
      <Rect x={-4.5} y={-11.8} width={9} height={7.3} rx={1.2} fill="#c3c7cc" />
      <Rect x={-4.2} y={-2.5} width={8.4} height={9.5} rx={0.5} fill="#a9adb3" />
    </>
  ),
  note: 'Its USB end is above D0 and 5V: face it off a board edge.',
};

/** The others in the family have the same 14 pins and size, from Seeed's own symbol library. Pads underneath are left out. */
export const xiao = xiaoEsp32c6;
