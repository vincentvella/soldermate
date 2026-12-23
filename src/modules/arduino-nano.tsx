import { Rect } from '#svg';
import { column, type ModuleDefinition } from './define.js';

/** From KiCad's Arduino Nano footprint. USB at the bottom, past D12 and D13. */
export const arduinoNano: ModuleDefinition = {
  pins: [
    ...column(['TX', 'RX', 'RST', 'GND', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12'], 0),
    ...column(['VIN', 'GND', 'RST', '5V', 'A7', 'A6', 'A5', 'A4', 'A3', 'A2', 'A1', 'A0', 'AREF', '3V3', 'D13'], 6),
  ],
  size: [17.8, 45.7],
  offset: { x: 0, y: 1.27 },
  fill: '#1d6f86',
  Art: () => (
    <>
      <Rect x={-3.8} y={15.8} width={7.6} height={8.4} rx={0.4} fill="#c3c7cc" />
      <Rect x={-3.6} y={-6} width={7.2} height={7.2} rx={0.3} fill="#1f1f20" transform="rotate(45 0 -2.4)" />
      <Rect x={-1.7} y={7.5} width={3.4} height={4} rx={0.4} fill="#e6e8ea" />
    </>
  ),
  note: 'The classic 5V Nano. Its USB end is past D12 and D13: face it off a board edge. Its GND pins are joined, and so are its RST pins. A4 is SDA and A5 is SCL. A6 and A7 only read analog.',
};
