import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const panelButton: DeviceDefinition = {
  pads: [{ name: '1', x: 4, y: 1.5 }, { name: '2', x: 10, y: 1.5 }],
  size: [14, 20],
  names: 7,
  ink: '#ffffff',
  Art: () => (
    <>
      <Path d="M4 1.5V6M10 1.5V6" stroke="#b9bcc0" strokeWidth={1.8} />
      <Rect x={2} y={4} width={10} height={8} rx={0.6} fill="#26282b" {...rim} />
      <Rect x={0.5} y={12} width={13} height={2.6} rx={0.6} fill="#3a3d42" {...rim} />
      <Rect x={3.5} y={14.6} width={7} height={4.6} rx={1.4} fill="#1b1c1e" {...rim} />
    </>
  ),
};
