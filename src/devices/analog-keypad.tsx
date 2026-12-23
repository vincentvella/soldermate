import { Circle, G, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const analogKeypad: DeviceDefinition = {
  pads: [{ name: 'GND', x: 14, y: 2 }, { name: 'VCC', x: 21, y: 2 }, { name: 'OUT', x: 28, y: 2 }],
  size: [42, 20],
  names: 5.4,
  ink: '#ffffff',
  about: '5 buttons on one analog output (AD Key). Go by the names printed on it.',
  Art: () => (
    <>
      <Rect width={42} height={20} rx={1} fill="#23262b" {...rim} />
      {[5, 13, 21, 29, 37].map((x) => (
        <G key={x}>
          <Rect x={x - 3} y={10} width={6} height={6} rx={0.4} fill="#b9bcc0" />
          <Circle cx={x} cy={13} r={1.8} fill="#e6e8ea" />
        </G>
      ))}
    </>
  ),
};
