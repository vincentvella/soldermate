import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const changeoverSwitch: DeviceDefinition = {
  pads: [{ name: '1', x: 3.5, y: 1.5 }, { name: 'C', x: 9.5, y: 1.5 }, { name: '3', x: 15.5, y: 1.5 }],
  size: [19, 24],
  names: 7,
  ink: '#ffffff',
  about: 'Any 3-pin switch or rocker (on-on, on-off-on): C is the common pin in the middle, joined to 1 or 3.',
  Art: () => (
    <>
      <Path d="M3.5 1.5V6M9.5 1.5V6M15.5 1.5V6" stroke="#b9bcc0" strokeWidth={1.8} />
      <Rect x={0.5} y={4} width={18} height={9} rx={0.6} fill="#2b5c9e" {...rim} />
      <Rect x={6.5} y={13} width={6} height={5} fill="#c3c7cc" {...rim} />
      <Path d="M9.5 18L12 23" stroke="#d8dade" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
};
