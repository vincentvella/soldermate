import { Circle, Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const potentiometer: DeviceDefinition = {
  pads: [{ name: '1', x: 5, y: 1.5 }, { name: 'wiper', x: 12, y: 1.5 }, { name: '3', x: 19, y: 1.5 }],
  size: [24, 28],
  names: 6.6,
  ink: '#ffffff',
  about: 'A panel potentiometer on wires, seen from the shaft side.',
  Art: () => (
    <>
      <Path d="M5 1.5V6M12 1.5V6M19 1.5V6" stroke="#b9bcc0" strokeWidth={1.8} />
      <Rect x={1.5} y={4} width={21} height={6} rx={0.6} fill="#7a4320" {...rim} />
      <Circle cx={12} cy={17.5} r={10} fill="#8b9097" {...rim} />
      <Circle cx={12} cy={17.5} r={4.5} fill="#c3c7cc" {...rim} />
      <Path d="M12 17.5V13.4" stroke="#3a3d42" strokeWidth={0.8} />
    </>
  ),
};
