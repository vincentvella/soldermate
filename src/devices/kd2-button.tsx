import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

const pads = row(['NC1', 'C1', 'NO1', 'NC2', 'C2', 'NO2', 'LED+', 'LED-'], 4, 6, 1.5);

/** Named by what each terminal does: where each one sits on the real switch is not known, so the guide must not say. */
export const kd2Button: DeviceDefinition = {
  pads,
  size: [50, 32],
  names: 7,
  ink: '#ffffff',
  about: 'KD2-22: a square momentary button with 8 terminals, two separate switches and a light. Pressing joins C1 to NO1 and C2 to NO2. The light is a bare red LED (1.8V), so it needs its own resistor. The terminal positions are not known: tell the reader to find them with a multimeter, using its beep test with the button up and pressed, and its diode test for the light.',
  Art: () => (
    <>
      <Path d={pads.map(({ x }) => `M${x} 1.5V6`).join('')} stroke="#b9bcc0" strokeWidth={1.8} />
      <Rect x={0.5} y={4} width={49} height={7} rx={0.6} fill="#26282b" {...rim} />
      <Rect x={15} y={11} width={20} height={20} rx={1} fill="#1b1c1e" {...rim} />
      <Rect x={17} y={13} width={16} height={16} rx={1} fill="#303338" {...rim} />
      <Rect x={22} y={16} width={6} height={2} rx={0.6} fill="#e0463d" />
    </>
  ),
};
