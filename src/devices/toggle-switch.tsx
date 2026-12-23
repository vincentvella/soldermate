import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const toggleSwitch: DeviceDefinition = {
  pads: [{ name: '1', x: 4, y: 1.5 }, { name: '2', x: 10, y: 1.5 }],
  size: [14, 24],
  names: 7,
  ink: '#ffffff',
  Art: () => (
    <>
      <Path d="M4 1.5V6M10 1.5V6" stroke="#b9bcc0" strokeWidth={1.8} />
      <Rect x={0.5} y={4} width={13} height={9} rx={0.6} fill="#2b5c9e" {...rim} />
      <Rect x={4} y={13} width={6} height={5} fill="#c3c7cc" {...rim} />
      <Path d="M7 18L9 23" stroke="#d8dade" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
};
