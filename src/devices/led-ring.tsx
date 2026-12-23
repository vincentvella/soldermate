import { Circle, Rect } from '#svg';
import { n } from '../geometry.js';
import type { DeviceDefinition } from './define.js';

const LIGHTS = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12)
  .map((turn) => ({ x: 22 + 19 * Math.sin(turn), y: 22 - 19 * Math.cos(turn) }))
  .filter(({ y }) => y > 8); // the pads take the place of the top ones

/** Pads sit in different places on different rings, so go by their printed names. */
export const ledRing: DeviceDefinition = {
  pads: [{ name: '5V', x: 13, y: 5.4 }, { name: 'GND', x: 19, y: 3.2 }, { name: 'DI', x: 25, y: 3.2 }, { name: 'DO', x: 31, y: 5.4 }],
  size: [44, 44],
  names: 10.5,
  Art: () => (
    <>
      <Circle cx={22} cy={22} r={19} fill="none" stroke="#8f8880" strokeWidth={6.4} />
      <Circle cx={22} cy={22} r={19} fill="none" stroke="#23262b" strokeWidth={6} />
      {LIGHTS.map(({ x, y }, i) => <Rect key={i} x={n(x - 1.3)} y={n(y - 1.3)} width={2.6} height={2.6} rx={0.4} fill="#f4f1e8" />)}
    </>
  ),
};
