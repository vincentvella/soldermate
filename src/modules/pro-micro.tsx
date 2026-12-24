import { Rect } from '#svg';
import { column, type ModuleDefinition } from './define.js';

/** From SparkFun's Pro Micro board file: the body reaches further past the pins at the USB end, which is the top. */
const board = (left: string[], right: string[]): Omit<ModuleDefinition, 'fill' | 'Art' | 'note'> => ({ pins: [...column(left, 0), ...column(right, 6)], size: [17.8, 33], offset: { x: 0, y: -1.27 } });

export const proMicro: ModuleDefinition = {
  ...board(['TX', 'RX', 'GND', 'GND', '2', '3', '4', '5', '6', '7', '8', '9'], ['RAW', 'GND', 'RST', 'VCC', 'A3', 'A2', 'A1', 'A0', '15', '14', '16', '10']),
  fill: '#a8322c',
  Art: () => (
    <>
      <Rect x={-3.8} y={-17.6} width={7.6} height={4.2} rx={0.6} fill="#c3c7cc" />
      <Rect x={-3.6} y={-1.5} width={7.2} height={7.2} rx={0.3} fill="#1f1f20" transform="rotate(45 0 2.1)" />
    </>
  ),
  note: 'Its USB end is above TX and RAW: face it off a board edge. Its GND pins are joined.',
};

/**
 * Pins by the names printed on it, which are the chip's own ("D3" is port D, bit 3), not Arduino numbers.
 * shortcut: sized as a Pro Micro, which it replaces; measure one before relying on a tight fit.
 */
export const eliteC: ModuleDefinition = {
  ...board(['D3', 'D2', 'GND', 'GND', 'D1', 'D0', 'D4', 'C6', 'D7', 'E6', 'B4', 'B5'], ['B0', 'GND', 'RST', 'VCC', 'F4', 'F5', 'F6', 'F7', 'B1', 'B3', 'B2', 'B6']),
  fill: '#23262b',
  Art: () => (
    <>
      <Rect x={-4.5} y={-17.8} width={9} height={4.4} rx={1.2} fill="#c3c7cc" />
      <Rect x={-3.6} y={-1.5} width={7.2} height={7.2} rx={0.3} fill="#4a4d52" transform="rotate(45 0 2.1)" />
    </>
  ),
  note: 'Its USB end is above D3 and B0: face it off a board edge. Its GND pins are joined. It has no RAW pin: B0, where a Pro Micro has RAW, is a data pin, so never feed power into it. VCC is 5V. Pin names are the chip ports printed on it, not Arduino numbers, so say the Arduino number too when the code uses it. Leave the five extra pins on its short edge (B7, D5, C7, F1, F0) unused.',
};

/** Pins by the names printed on it: "017" is P0.17. */
export const niceNano: ModuleDefinition = {
  ...board(['006', '008', 'GND', 'GND', '017', '020', '022', '024', '100', '011', '104', '106'], ['RAW', 'GND', 'RST', 'VCC', '031', '029', '002', '115', '113', '111', '010', '009']),
  fill: '#23262b',
  Art: () => (
    <>
      <Rect x={-4.5} y={-17.8} width={9} height={4.4} rx={1.2} fill="#c3c7cc" />
      <Rect x={-4} y={-1} width={8} height={10} rx={0.4} fill="#a9adb3" />
    </>
  ),
  note: 'Its USB end is above 006 and RAW: face it off a board edge. Its GND pins are joined.',
};
