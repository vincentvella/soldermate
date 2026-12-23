import { Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

export const lipoCharger: DeviceDefinition = {
  pads: row(['OUT+', 'B+', 'B-', 'OUT-'], 4, 7, 2),
  size: [29, 34],
  names: 5.4,
  ink: '#ffffff',
  about: 'A TP4056 board with protection: it charges one lithium cell from USB. The cell goes to B+ and B-, the circuit to OUT+ and OUT-, never to B-. A board without OUT pads has no protection: say not to use it. It charges at 1A as sold, too much for a cell under 1000mAh: say so. Switch the circuit off while it charges.',
  Art: () => (
    <>
      <Rect width={29} height={34} rx={1} fill="#1f4f9e" {...rim} />
      <Rect x={10} y={28.5} width={9} height={6.5} rx={1} fill="#c3c7cc" {...rim} />
      <Rect x={11} y={15} width={7} height={5.4} rx={0.4} fill="#1f1f20" />
      <Rect x={4} y={24} width={2.4} height={1.4} fill="#e0463d" />
      <Rect x={22.6} y={24} width={2.4} height={1.4} fill="#4f8df0" />
    </>
  ),
};
