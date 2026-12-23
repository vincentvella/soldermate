import { Circle, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

/** The real layout and size, USB on the left. Only one of its three GND holes is named. */
export const arduinoUno: DeviceDefinition = {
  pads: [
    ...row(['SCL', 'SDA', 'AREF', 'GND', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8'], 18.8, 2.54, 2.5),
    ...row(['D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'], 45.72, 2.54, 2.5),
    ...row(['IOREF', 'RST', '3V3', '5V'], 30.48, 2.54, 50.8),
    { name: 'VIN', x: 45.72, y: 50.8 },
    ...row(['A0', 'A1', 'A2', 'A3', 'A4', 'A5'], 50.8, 2.54, 50.8),
  ],
  size: [68.6, 53.3],
  names: 3.6,
  sideways: true,
  ink: '#ffffff',
  about: 'Give every ground wire the one GND pad, or run one wire to a ground rail or trace.',
  Art: () => (
    <>
      <Rect width={68.6} height={53.3} rx={1.5} fill="#1d6f86" {...rim} />
      <Rect x={-6.3} y={9} width={16} height={12} fill="#c3c7cc" {...rim} />
      <Rect x={-1.8} y={40.6} width={13.5} height={9} fill="#26282b" {...rim} />
      <Rect x={29} y={33} width={36} height={9} rx={0.5} fill="#26282b" {...rim} />
      <Circle cx={31} cy={37.5} r={0.9} fill="#55595f" />
      <Rect x={17.5} y={1.2} width={25.4} height={2.6} fill="#1b1c1e" />
      <Rect x={44.4} y={1.2} width={20.4} height={2.6} fill="#1b1c1e" />
      <Rect x={26.7} y={49.5} width={20.4} height={2.6} fill="#1b1c1e" />
      <Rect x={49.5} y={49.5} width={15.3} height={2.6} fill="#1b1c1e" />
    </>
  ),
};
