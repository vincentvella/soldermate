import { G, Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const batteryHolder: DeviceDefinition = {
  pads: [{ name: '+', x: 14, y: 1.5 }, { name: '-', x: 24, y: 1.5 }],
  size: [38, 27],
  names: 7.6,
  ink: '#ffffff',
  Art: () => (
    <>
      <Path d="M14 1.5V5" stroke="#c8322b" strokeWidth={1.3} />
      <Path d="M24 1.5V5" stroke="#3a3d42" strokeWidth={1.3} />
      <Rect x={0.5} y={5} width={37} height={21.8} rx={1} fill="#26282b" {...rim} />
      {[10, 15.4, 20.8].map((y) => (
        <G key={y}>
          <Rect x={3} y={y} width={31} height={5} rx={0.8} fill="#d8a13a" />
          <Rect x={3} y={y} width={21} height={5} rx={0.8} fill="#4a4d52" />
          <Rect x={34} y={y + 1.5} width={1.4} height={2} fill="#c3c7cc" />
        </G>
      ))}
    </>
  ),
};
