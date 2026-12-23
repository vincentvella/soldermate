import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const usbCable: DeviceDefinition = {
  pads: [{ name: '5V', x: 5, y: 1.5 }, { name: 'GND', x: 13, y: 1.5 }],
  size: [18, 34],
  names: 18,
  ink: '#ffffff',
  about: 'A USB plug with two bare leads, for power only.',
  Art: () => (
    <>
      <Path d="M5 1.5C5 9 8.5 8 8.5 13" stroke="#c8322b" strokeWidth={1.3} fill="none" />
      <Path d="M13 1.5C13 9 9.5 8 9.5 13" stroke="#3a3d42" strokeWidth={1.3} fill="none" />
      <Rect x={2} y={12} width={14} height={12} rx={1.4} fill="#26282b" {...rim} />
      <Rect x={3} y={24} width={12} height={9.6} fill="#c3c7cc" {...rim} />
      <Rect x={5} y={27} width={2.4} height={2.4} fill="#55595f" />
      <Rect x={10.6} y={27} width={2.4} height={2.4} fill="#55595f" />
    </>
  ),
};
