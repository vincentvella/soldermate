import { Circle, G, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

export const analogKeypad: DeviceDefinition = {
  pads: row(['OUT', 'VCC', 'GND'], 25, 7, 2),
  size: [46, 20],
  names: 5.4,
  ink: '#ffffff',
  about: '5 buttons on one analog output (AD Key). Go by the names printed on it.',
  Art: () => (
    <>
      <Rect width={46} height={20} rx={1} fill="#b3262b" {...rim} />
      {[5, 14, 23, 32, 41].map((x) => (
        <G key={x}>
          <Rect x={x - 3.4} y={10} width={6.8} height={6.8} rx={0.4} fill="#26282b" />
          <Circle cx={x} cy={13.4} r={3} fill="#f2cf3a" />
        </G>
      ))}
    </>
  ),
};
