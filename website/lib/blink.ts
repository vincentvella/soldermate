import type { Guide } from 'soldermate';

/** The guide used as the example all over the docs and the README. `src/soldermate.test.ts` checks it. */
export const blink: Guide = {
  title: 'Blink an LED',
  board: { kind: 'breadboard', size: 'mini' },
  devices: [{ id: 'Uno', kind: 'arduino-uno' }],
  steps: [
    {
      text: 'Push in the LED, long leg on the left.',
      add: [{ id: 'D1', part: { kind: 'led', color: 'red' }, holes: ['e9', 'e10'] }],
    },
    {
      text: 'Add the 470Ω resistor, either way round.',
      add: [{ id: 'R1', part: { kind: 'resistor', value: '470Ω' }, holes: ['c5', 'c9'] }],
    },
    {
      text: 'Run two wires to the Arduino: red to pin 9, black to ground.',
      add: [
        { part: { kind: 'wire', color: 'red' }, holes: ['a5', '@Uno D9'] },
        { part: { kind: 'wire', color: 'black' }, holes: ['a10', '@Uno GND'] },
      ],
    },
  ],
};

/** What should end up connected, for `checkWiring`. */
export const blinkNets = [['@Uno D9', 'R1.1'], ['R1.2', 'D1.A'], ['D1.K', '@Uno GND']];
