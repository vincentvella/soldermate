import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const prewiredLed: DeviceDefinition = {
  pads: [{ name: '+', x: 4, y: 1.5 }, { name: '-', x: 12, y: 1.5 }],
  size: [16, 28],
  names: 5.6,
  ink: '#ffffff',
  about: 'An LED with leads and its own resistor, for the voltage printed on it (often 9-12V).',
  Art: () => (
    <>
      <Path d="M4 1.5C4 9 7 8 7 15" stroke="#c8322b" strokeWidth={1.3} fill="none" />
      <Path d="M12 1.5C12 9 9 8 9 15" stroke="#3a3d42" strokeWidth={1.3} fill="none" />
      <Rect x={1} y={3.4} width={14} height={4.4} rx={0.6} fill="#26282b" {...rim} />
      <Rect x={5} y={14} width={6} height={2} fill="#35a853" {...rim} />
      <Path d="M5.5 16H10.5V22A2.5 2.5 0 0 1 5.5 22Z" fill="#35a853" {...rim} />
    </>
  ),
};
