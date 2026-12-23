import { Circle, Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const battery9v: DeviceDefinition = {
  pads: [{ name: '+', x: 8, y: 1.5 }, { name: '-', x: 18, y: 1.5 }],
  size: [26, 44],
  names: 15,
  ink: '#ffffff',
  about: 'A 9V battery on a snap connector.',
  Art: () => (
    <>
      <Path d="M8 1.5V8" stroke="#c8322b" strokeWidth={1.3} />
      <Path d="M18 1.5V8" stroke="#3a3d42" strokeWidth={1.3} />
      <Rect x={1.5} y={6} width={23} height={4.5} rx={1} fill="#1b1c1e" {...rim} />
      <Rect x={0.5} y={10.5} width={25} height={33} rx={1} fill="#26282b" {...rim} />
      <Rect x={0.5} y={32} width={25} height={11.5} rx={1} fill="#d8a13a" />
      <Circle cx={8} cy={8.2} r={1.3} fill="#c3c7cc" />
      <Circle cx={18} cy={8.2} r={1.3} fill="#c3c7cc" />
    </>
  ),
};
