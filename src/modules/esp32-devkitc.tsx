import { Rect } from '#svg';
import { column, type ModuleDefinition } from './define.js';

/**
 * Pins from Espressif's own KiCad library. Antenna at the top, USB at the bottom.
 * shortcut: the 54.4mm length, antenna included, is not from that library; measure one before relying on a tight fit.
 */
export const esp32DevKitC: ModuleDefinition = {
  pins: [
    ...column(['3V3', 'EN', 'VP', 'VN', '34', '35', '32', '33', '25', '26', '27', '14', '12', 'GND', '13', 'D2', 'D3', 'CMD', '5V'], 0),
    ...column(['GND', '23', '22', 'TX', 'RX', '21', 'GND', '19', '18', '5', '17', '16', '4', '0', '2', '15', 'D1', 'D0', 'CLK'], 10),
  ],
  size: [27.9, 54.4],
  offset: { x: 0, y: -3.5 },
  fill: '#23262b',
  Art: () => (
    <>
      <Rect x={-9} y={-27.2} width={18} height={6.5} fill="#3a3d42" />
      <Rect x={-8} y={-20} width={16} height={17.5} rx={0.5} fill="#b9bcc0" />
      <Rect x={-3.8} y={22.4} width={7.6} height={5.6} rx={0.5} fill="#c3c7cc" />
    </>
  ),
  note: 'Only the 38-pin DevKitC with its rows 25.4mm apart. Many cheap ESP32 boards have 30 pins or closer rows: use the device "other" for those. Its USB end is past 5V and CLK: face it off a board edge, and keep metal away from the antenna end. Its GND pins are joined. Never use D0 to D3, CMD or CLK (its own memory). 34, 35, VP and VN are inputs only. Leave 0, 2, 12 and 15 free when you can: they matter while it starts. 3.3V only.',
};
