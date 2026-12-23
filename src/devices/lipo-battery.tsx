import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

export const lipoBattery: DeviceDefinition = {
  pads: row(['+', '-'], 14, 8, 1.4),
  size: [36, 32],
  names: 9.4,
  ink: '#ffffff',
  about: 'One rechargeable lithium cell, 3.0 to 4.2V. Tell the reader to check + and - with a meter, because plugs are wired both ways round, and never to short, pierce or solder on the cell. Charge it only through a lipo-charger.',
  Art: () => (
    <>
      <Path d="M14 1.4V8" stroke="#c43d32" strokeWidth={1.3} />
      <Path d="M22 1.4V8" stroke="#3f4146" strokeWidth={1.3} />
      <Rect x={0.5} y={7} width={35} height={24.5} rx={1.6} fill="#a9adb3" {...rim} />
      <Rect x={0.5} y={7} width={35} height={4.8} rx={1.2} fill="#8a6a1f" />
    </>
  ),
};
