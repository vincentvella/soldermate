import type { Guide } from '../src/index.js';

// Tapping the wire charges the capacitor, which then feeds the transistor's base until it runs down.
export const afterglow: Guide = {
  title: 'Afterglow light',
  steps: [
    {
      text: 'Push the transistor into row b with its flat side facing you. On a 2N3904 the legs are emitter, base, collector from left to right. Join the emitter to the bottom blue rail.',
      add: [
        { part: { kind: 'transistor', name: '2N3904' }, holes: ['b20', 'b21', 'b22'] },
        { part: { kind: 'wire', color: 'black' }, holes: ['a20', 'bottom-20'] },
      ],
    },
    {
      text: 'Add the 47k resistor to the base. Either way round is fine.',
      add: [{ part: { kind: 'resistor', value: '47k', tolerance: 5 }, holes: ['e17', 'e21'] }],
    },
    {
      text: 'Add the capacitor. Its striped side is negative and goes on the left. Wire that side to the blue rail and the other side to the resistor.',
      add: [
        { part: { kind: 'electrolytic', value: '100µF' }, holes: ['b13', 'b12'] },
        { part: { kind: 'wire', color: 'black' }, holes: ['a12', 'bottom-12'] },
        { part: { kind: 'wire', color: 'yellow' }, holes: ['a13', 'a17'] },
      ],
    },
    {
      text: 'Add the LED with its flat, shorter-legged side on the left, then bring the collector across the gap to it.',
      add: [
        { part: { kind: 'led', color: 'green' }, holes: ['g23', 'g22'] },
        { part: { kind: 'wire', color: 'green' }, holes: ['e22', 'f22'] },
      ],
    },
    {
      text: 'Connect the LED to the top red rail through the 470Ω resistor.',
      add: [
        { part: { kind: 'resistor', value: '470Ω', tolerance: 5 }, holes: ['f23', 'f27'] },
        { part: { kind: 'wire', color: 'red' }, holes: ['j27', 'top+27'] },
      ],
    },
    {
      text: 'Add the 100Ω charging resistor and its red wire.',
      add: [
        { part: { kind: 'resistor', value: '100Ω', tolerance: 5 }, holes: ['g9', 'g13'] },
        { part: { kind: 'wire', color: 'red' }, holes: ['j9', 'top+9'] },
      ],
    },
    {
      text: 'Connect 5V to the top red rail and ground to the bottom blue rail. Fit the orange wire for a second, then pull one end out. The LED stays lit and slowly fades.',
      add: [{ part: { kind: 'wire', color: 'orange' }, holes: ['f13', 'd17'] }],
    },
  ],
};
