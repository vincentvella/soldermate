import { Circle, Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

const LEADS = [{ x: 11.5, color: '#7a4320' }, { x: 13, color: '#c8322b' }, { x: 14.5, color: '#e87a1d' }];

export const servo: DeviceDefinition = {
  pads: [{ name: 'GND', x: 6, y: 2 }, { name: 'V+', x: 13, y: 2 }, { name: 'signal', x: 20, y: 2 }],
  size: [26, 32],
  names: 5.2,
  ink: '#ffffff',
  Art: () => (
    <>
      <Rect x={2} y={0} width={22} height={7.5} rx={0.8} fill="#26282b" {...rim} />
      {LEADS.map(({ x, color }) => <Path key={x} d={`M${x} 7.5V13`} stroke={color} strokeWidth={1.3} />)}
      <Rect x={0.5} y={16} width={25} height={3} fill="#2f63bd" {...rim} />
      <Rect x={4} y={12.5} width={18} height={19} rx={1} fill="#2f63bd" {...rim} />
      <Circle cx={13} cy={22} r={4.5} fill="#274f96" />
      <Rect x={11.4} y={19} width={3.2} height={12} rx={1.6} fill="#f4f1e8" {...rim} />
      <Circle cx={13} cy={22} r={1} fill="#8f8880" />
    </>
  ),
};
