import { G, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

const SLOTS = ['1', '2', '3', '4', '5'];

export const leverConnector: DeviceDefinition = {
  pads: row(SLOTS, 4, 6, 2),
  joined: [SLOTS],
  size: [32, 19],
  names: 5.2,
  ink: '#3a3d42',
  about: 'A lever connector (Wago 221): every wire pushed into it is joined, without solder, so use one per net and put all its wires in one net. Use it where a current is too much for a breadboard, or where several supply wires meet. It has 5 slots; any will do. It grips stripped wire of about 24 to 12 AWG, not jumper pins.',
  Art: () => (
    <>
      <Rect width={32} height={19} rx={1} fill="#e4e6e8" {...rim} />
      {SLOTS.map((slot, i) => (
        <G key={slot}>
          <Rect x={1.8 + i * 6} y={7} width={4.4} height={10} rx={0.8} fill="#e8782a" {...rim} />
        </G>
      ))}
    </>
  ),
};
