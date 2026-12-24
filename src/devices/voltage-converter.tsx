import { Circle, Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

export const voltageConverter: DeviceDefinition = {
  pads: row(['IN+', 'IN-', 'OUT-', 'OUT+'], 5, 9, 2),
  joined: [['IN-', 'OUT-']],
  size: [37, 26],
  names: 5.4,
  ink: '#ffffff',
  about: 'A ready-made board that steps a voltage up or down (MT3608, LM2596, Mini360). Go by the names printed on it. Its IN- and OUT- are joined on the board, so put them in one net. Say in a step what voltage to set, and to set it with its screw and a meter before anything is connected to OUT.',
  Art: () => (
    <>
      <Rect width={37} height={26} rx={1} fill="#1f4f9e" {...rim} />
      <Rect x={4} y={10} width={12} height={12} rx={1.4} fill="#3a3d42" {...rim} />
      <Circle cx={10} cy={16} r={3.6} fill="#8f5a2c" />
      <Rect x={20} y={10.5} width={12} height={6} rx={0.4} fill="#2f63bd" {...rim} />
      <Circle cx={29.6} cy={12.4} r={1.4} fill="#d8b45a" />
      <Path d="M28.6 12.4H30.6" stroke="#6b5420" strokeWidth={0.4} />
      <Rect x={22} y={19} width={7} height={4} rx={0.3} fill="#1f1f20" />
    </>
  ),
};
