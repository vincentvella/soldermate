import { Circle, Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const fan: DeviceDefinition = {
  pads: [{ name: '+', x: 15, y: 1.5 }, { name: '-', x: 25, y: 1.5 }],
  size: [40, 46],
  names: 8.4,
  ink: '#ffffff',
  about: 'A DC fan. It is a motor, so switch it through a transistor with a flyback diode.',
  Art: () => (
    <>
      <Path d="M15 1.5V8" stroke="#c8322b" strokeWidth={1.3} />
      <Path d="M25 1.5V8" stroke="#3a3d42" strokeWidth={1.3} />
      <Rect x={0.5} y={6} width={39} height={39} rx={2} fill="#26282b" {...rim} />
      <Circle cx={20} cy={26.5} r={16} fill="#3a3d42" />
      {Array.from({ length: 7 }, (_, i) => <Path key={i} d="M20 21C22 17 25 13 24 11.5C19 10.5 15 13 17.5 21Z" fill="#1b1c1e" transform={`rotate(${(i * 360) / 7} 20 26.5)`} />)}
      <Circle cx={20} cy={26.5} r={6} fill="#55595f" />
    </>
  ),
};
