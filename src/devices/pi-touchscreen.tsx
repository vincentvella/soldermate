import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

export const piTouchscreen: DeviceDefinition = {
  pads: row(['5V', 'GND'], 40, 8, 1.4),
  size: [88, 58],
  names: 7,
  ink: '#ffffff',
  about: 'The Raspberry Pi 7 inch touchscreen. Picture and touch reach the Pi over its ribbon cable, so only power is wired here: 5V and GND from the Pi or a 5V supply. One in a case is usually powered by its own USB cable: then leave it out of devices and say in a step where the ribbon and the USB plug go.',
  Art: () => (
    <>
      <Path d="M40 1.4V5" stroke="#c43d32" strokeWidth={1.2} />
      <Path d="M48 1.4V5" stroke="#3f4146" strokeWidth={1.2} />
      <Rect y={4} width={88} height={54} rx={2.4} fill="#1b1c1e" {...rim} />
      <Rect x={5} y={10} width={78} height={43} fill="#24405c" />
      <Path d="M5 53L48 10H64L21 53Z" fill="#ffffff" fillOpacity={0.06} />
    </>
  ),
};
