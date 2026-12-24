import type { Guide, PartData as Part } from '../src/index.js';

const trace = (...holes: string[]) => ({ part: { kind: 'trace' } as Part, holes });

// The knob needs INPUT_PULLUP on D1, D2 and D3, so no resistors of its own.
export const lamp: Guide = {
  title: 'Desk lamp with a knob',
  board: { kind: 'perfboard', columns: 20, rows: 14 },
  devices: [{ id: 'Ring', kind: 'led-ring' }],
  steps: [
    {
      text: 'Lay the board with its long side towards you: a1 is bottom left. Fit the 330Ω resistor either way round, then the XIAO on its pin headers with the USB socket at the top edge. Solder every pin underneath.',
      add: [
        { id: 'R1', part: { kind: 'resistor', value: '330Ω', digits: 3 }, holes: ['b12', 'b8'] },
        { id: 'U1', part: { kind: 'module', name: 'XIAO ESP32C6' }, holes: ['m12', 'l12', 'k12', 'j12', 'i12', 'h12', 'g12', 'm18', 'l18', 'k18', 'j18', 'i18', 'h18', 'g18'] },
      ],
    },
    {
      text: 'Snip or flatten the encoder’s two side lugs, and ease its two switch pins outward a little. The side with three pins faces the XIAO.',
      add: [{ id: 'E1', part: { kind: 'module', name: 'EC11 encoder' }, holes: ['k9', 'l9', 'm9', 'm3', 'k3'] }],
    },
    {
      text: 'Turn the board over; left and right are now swapped. Join D1, D2 and D3 to the encoder and D6 to the resistor with bare wire. None of these may touch each other.',
      add: [trace('l12', 'l11', 'm11', 'm9'), trace('k12', 'k9'), trace('j12', 'j3', 'k3'), trace('g12', 'b12')],
    },
    {
      text: 'Turn it back. Fit the 1000µF capacitor with its striped, negative side on the left. Backwards, it can burst.',
      add: [{ id: 'C1', part: { kind: 'electrolytic', value: '1000µF', diameter: 10, height: 16 }, holes: ['c17', 'c15'] }],
    },
    {
      text: 'Solder three wires from the board to the ring. Go by the names printed on the ring, because the pads may be in other places on yours. Use DI, not DO.',
      add: [
        { part: { kind: 'wire', color: 'red' }, holes: ['a17', '@Ring 5V'] },
        { part: { kind: 'wire', color: 'black' }, holes: ['a15', '@Ring GND'] },
        { part: { kind: 'wire', color: 'yellow' }, holes: ['a8', '@Ring DI'] },
      ],
    },
    {
      text: 'Turn the board over again for power, ground and the ring’s data. Use plenty of solder on the 5V and ground runs.',
      add: [trace('m18', 'm19', 'c19', 'c17', 'a17'), trace('l18', 'l15', 'a15'), trace('l9', 'l3', 'n3', 'n14', 'l14', 'l15'), trace('b8', 'a8')],
    },
    { text: 'Look for solder bridges and check the capacitor’s stripe. Then plug in USB and load a 24-LED test on pin D6, with the brightness at 64 or less.' },
  ],
};
