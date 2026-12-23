import { G, Path, Rect } from '#svg';
import { Label } from '../shapes.js';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

const KEYS = [...'123A456B789C*0#D'].map((key, i) => ({ key, x: 4 + (i % 4) * 10, y: 21 + Math.floor(i / 4) * 10 }));

export const keypad4x4: DeviceDefinition = {
  pads: row(['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3', 'C4'], 13.1, 2.54, 2),
  size: [44, 62],
  names: 6,
  sideways: true,
  ink: '#ffffff',
  about: 'A 16-key membrane keypad: 4 rows, 4 columns. The order differs between makes, so tell the builder to check with a meter.',
  Art: () => (
    <>
      <Rect x={11.5} y={0.5} width={21} height={8} rx={0.5} fill="#26282b" {...rim} />
      <Path d="M22 8.5V18" stroke="#8b9097" strokeWidth={18} />
      <Rect x={0.5} y={17} width={43} height={44.5} rx={1.5} fill="#26282b" {...rim} />
      {KEYS.map(({ key, x, y }) => (
        <G key={key}>
          <Rect x={x - 1} y={y - 1.5} width={8} height={8} rx={1} fill={/\d/.test(key) ? '#2f63bd' : '#c8322b'} />
          <Label x={x + 3} y={y + 2.5} size={4} width={6} fill="#ffffff">{key}</Label>
        </G>
      ))}
    </>
  ),
};
