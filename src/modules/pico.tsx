import { Circle, Rect } from '#svg';
import { column, type ModuleDefinition } from './define.js';

/** From KiCad's Raspberry Pi Pico footprint. Also the Pico W and Pico 2. USB at the top. */
export const pico: ModuleDefinition = {
  pins: [
    ...column(['GP0', 'GP1', 'GND', 'GP2', 'GP3', 'GP4', 'GP5', 'GND', 'GP6', 'GP7', 'GP8', 'GP9', 'GND', 'GP10', 'GP11', 'GP12', 'GP13', 'GND', 'GP14', 'GP15'], 0),
    ...column(['VBUS', 'VSYS', 'GND', 'EN', '3V3', 'VREF', 'GP28', 'GND', 'GP27', 'GP26', 'RUN', 'GP22', 'GND', 'GP21', 'GP20', 'GP19', 'GP18', 'GND', 'GP17', 'GP16'], 7),
  ],
  size: [21, 51],
  fill: '#2b7a4b',
  Art: () => (
    <>
      <Rect x={-4} y={-26.8} width={8} height={5.6} rx={0.5} fill="#c3c7cc" />
      <Rect x={-3.5} y={-4} width={7} height={7} rx={0.4} fill="#1f1f20" />
      <Rect x={-2.2} y={-15.5} width={4.4} height={3.4} rx={0.4} fill="#eef1f4" />
      <Circle cy={-13.8} r={1} fill="#c9cdd2" />
    </>
  ),
  note: 'Raspberry Pi Pico, Pico W or Pico 2. Its USB end is above GP0 and VBUS: face it off a board edge. Its GND pins are joined. VBUS is 5V from USB, VSYS takes 1.8 to 5.5V in, and its GPIO are 3.3V only.',
};
