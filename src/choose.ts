import type { Board } from './boards/index.js';
import { PROTOBOARDS, type ProtoboardName } from './boards/protoboard.js';
import { DEVICES, type DeviceKind } from './devices/index.js';
import type { Item, ItemKind } from './items/index.js';
import { MODULES } from './modules/index.js';
import { oneOf } from './parts/define.js';
import { PARTS, type Part, type PartKind } from './parts/index.js';

// Everything needed to have a language model choose the drawing of a part it sees or reads about: a JSON schema for the
// choice, the catalogue it chooses from, and a reader that turns the choice into something to draw.

/** One thing soldermate draws on its own. */
export type Picture = { part: Part } | { item: Item } | { device: DeviceKind } | { board: Board };

/** A model's choice. Everything but `kind` is null unless the catalogue asks for it. */
export type Choice = { kind: string; value: string | null; size: string | null; color: string | null; pins: number | null };

/** The numbers in a size like "3x10". */
function numbers(size: string | null, count: number, what: string): number[] {
  const found = (size?.match(/\d+(\.\d+)?/g) ?? []).map(Number);
  if (found.length !== count || found.some((n) => n <= 0 || n > 200)) throw new Error(`size must be ${what}, not ${size}`);
  return found;
}
function between(pins: number | null, low: number, high: number): number {
  if (!Number.isInteger(pins) || pins! < low || pins! > high) throw new Error(`pins must be ${low} to ${high}, not ${pins}`);
  return pins!;
}

/** Not offered: a breakout needs its pin names, and a trace isn't a thing. */
type LoosePart = Exclude<PartKind, 'breakout' | 'trace'>;

/** How to recognise each part. All are for through-hole mounting. Its own `read` takes the choice. */
const PART_LOOKS: Record<LoosePart, string> = {
  resistor: 'an axial resistor: a small body with colour bands and a wire from each end. value like "4.7kΩ", with " metal film" after it when it is one (blue body, 5 bands)',
  ceramic: 'a small ceramic capacitor on two wires, disc or blob. value like "100nF"',
  electrolytic: 'an electrolytic capacitor: an upright can on two wires. value like "100µF 16V"; size is the can in mm, like "5x11"; this one may be null',
  led: 'a round 3mm or 5mm LED on two legs. color is the light it gives: red, green, blue, yellow (also amber) or white',
  'rgb-led': 'a round LED on four legs. value is cathode or anode, whichever is common; cathode when unknown',
  diode: 'an axial diode: a small cylinder with a stripe at one end. value is its part number',
  transistor: 'anything in a TO-92 package, sensors too: a small black half-cylinder on three legs. value is its part number',
  'power-transistor': 'anything in a TO-220 package, regulators too: a black block with a metal tab. value is its part number',
  'sot23-adapter': 'a small adapter board that gives a SOT-23 chip three pins. value is the chip\'s part number, null when the board is empty',
  chip: 'a chip in a DIP package, two rows of legs. value is its part number; pins is 4 to 28',
  connector: 'one row of contacts to solder on a board. value is pin-header (bare square pins), screw-terminal, or jst-xh (a white shrouded header); pins is 1 to 20',
  button: 'a square tactile push button with four legs, about 6mm',
  'slide-switch': 'a tiny slide switch with three pins in a row',
  trimmer: 'a trimmer potentiometer, set with a screwdriver. value like "10kΩ"',
  photoresistor: 'a light-dependent resistor: a round face with a zigzag, on two wires',
  thermistor: 'a bead or disc thermistor on two wires. value like "10kΩ"',
  buzzer: 'a round black buzzer, about 12mm. value is active or passive; active when unknown',
  polyfuse: 'a resettable fuse: a flat yellow or orange tab on two wires. value is its current, like "500mA"',
  wire: 'loose hookup wire. color is red, black, blue, green, yellow, orange or white',
  module: `one of these exact boards or controls. value is one of ${Object.keys(MODULES).join(', ')}`,
};

const ENDS = ['male-male', 'male-female', 'female-female'] as const;
const CABLE_ENDS = ['jst', 'male', 'red-housing', 'bare'] as const;

const ITEM_LOOKS: { [K in ItemKind]: [looks: string, read: (choice: Choice) => Extract<Item, { kind: K }>] } = {
  screw: ['a socket head (hex key) machine screw. size is thread x length in mm, like "3x10"', ({ size }) => {
    const [diameter, length] = numbers(size, 2, 'thread x length, like "3x10"') as [number, number];
    return { kind: 'screw', diameter, length };
  }],
  nut: ['a hex nut. size is its thread in mm, like "3"', ({ size }) => ({ kind: 'nut', diameter: numbers(size, 1, 'one number of mm')[0]! })],
  washer: ['a flat washer. size is the screw it fits in mm, like "3"', ({ size }) => ({ kind: 'washer', diameter: numbers(size, 1, 'one number of mm')[0]! })],
  'heat-shrink': ['heat shrink tubing. size is its diameter before shrinking in mm: "3.2" for 1/8 inch', ({ size }) => ({ kind: 'heat-shrink', diameter: numbers(size, 1, 'one number of mm')[0]! })],
  'cable-tie': ['a cable tie', () => ({ kind: 'cable-tie' })],
  knob: ['a round knob for a potentiometer or encoder shaft', () => ({ kind: 'knob' })],
  flux: ['solder flux in a syringe', () => ({ kind: 'flux' })],
  'wall-adapter': ['a mains power supply that plugs into the wall. value is its output, like "12V"', ({ value }) => ({ kind: 'wall-adapter', label: value ?? 'DC' })],
  'battery-snap': ['a snap connector for a 9V battery, on two wires', () => ({ kind: 'battery-snap' })],
  'barrel-cable': ['a DC barrel plug on a cable with bare ends', () => ({ kind: 'barrel-cable' })],
  'jumper-wires': [`Dupont jumper wires. value is ${ENDS.join(', ')} (male is a pin, female a socket)`, ({ value }) => ({ kind: 'jumper-wires', ends: oneOf(value, ENDS, 'value') })],
  'jst-housing': ['an empty white JST XH plug housing. pins is 2 to 12', ({ pins }) => ({ kind: 'jst-housing', pins: between(pins, 2, 12) })],
  'crimp-terminal': ['a loose metal crimp terminal', () => ({ kind: 'crimp-terminal' })],
  'plug-cable': [`a short cable of 2 to 8 wires with a small plug on one or both ends. value is its two ends, like "jst to bare", each one of ${CABLE_ENDS.join(', ')} (male is bare pins, red-housing a red socket); pins is how many wires`, ({ value, pins }) => {
    const [left = null, right = null] = value?.split(' to ') ?? [];
    return { kind: 'plug-cable', pins: between(pins, 2, 8), ends: [oneOf(left, CABLE_ENDS, 'the first end'), oneOf(right, CABLE_ENDS, 'the second end')] };
  }],
  sot23: ['a bare SOT-23 chip: tiny, black, three legs. value is its part number', ({ value }) => ({ kind: 'sot23', name: value ?? '' })],
  'smd-button': ['a 12mm square surface-mount push button', () => ({ kind: 'smd-button' })],
  'micro-usb-socket': ['a bare micro USB socket', () => ({ kind: 'micro-usb-socket' })],
};

const DEVICE_LOOKS: Record<DeviceKind, string> = {
  'led-ring': 'a ring-shaped board of addressable LEDs (NeoPixel, WS2812)',
  servo: 'a small hobby servo (SG90)',
  'toggle-switch': 'a panel toggle switch with a metal lever and two terminals (MTS-101)',
  'panel-button': 'a round push button for a panel, with no light',
  'battery-holder': 'a holder for AA or AAA cells, with two leads',
  '9v-battery': 'a 9V block battery',
  'dc-jack': 'a DC barrel socket',
  'usb-cable': 'a USB-A plug on a cable with bare ends',
  'lipo-battery': 'a flat lithium polymer pouch cell',
  'lipo-charger': 'a TP4056 lithium charging board',
  'voltage-converter': 'a small board that steps a voltage up or down (MT3608, LM2596, Mini360)',
  'fuse-holder': 'an inline holder for a glass fuse',
  'changeover-switch': 'a panel switch or rocker with three terminals (on-on or on-off-on, MTS-123)',
  'lit-button': 'a round metal push button with a lit ring',
  'kd2-button': 'a square lit KD2-22 button',
  potentiometer: 'a full-size potentiometer with three solder lugs and a threaded neck, for a panel',
  'led-strip': 'a single-colour LED strip',
  'addressable-strip': 'an addressable LED strip with one data line (WS2812B, SK6812)',
  'addressable-strip-bi': 'an addressable LED strip with a backup data line (WS2813, WS2815)',
  'lever-connector': 'a lever wire connector (Wago 221)',
  'prewired-led': 'an LED already soldered to long red and black leads',
  fan: 'a square DC fan',
  'keypad-4x4': 'a 16-key matrix keypad',
  'analog-keypad': 'a board of five buttons on one analog output (AD Key)',
  'lcd-1602': 'a 16x2 character LCD',
  'arduino-uno': 'an Arduino Uno or a clone of one',
  'raspberry-pi': 'a full-size Raspberry Pi 3 or 4',
  'pi-touchscreen': 'a 7 inch Raspberry Pi touchscreen',
};

const BOARD_LOOKS: { [K in Board['kind']]: [looks: string, read: (choice: Choice) => Board] } = {
  breadboard: ['a solderless breadboard. value is full (830 holes), half (400) or mini (170)', ({ value }) => ({ kind: 'breadboard', size: oneOf(value, ['full', 'half', 'mini'], 'value') })],
  perfboard: ['a prototype board of separate holes. size is how many holes along its long side x its short side: count them, or 24x18 for a 5x7cm board, 20x14 for 4x6cm, 24x10 for 3x7cm, 28x7 for 2x8cm. color is brown for bare brown board, else null', ({ size, color }) => {
    const [columns, rows] = numbers(size, 2, 'holes along x holes up, like "24x18"') as [number, number];
    if (![columns, rows].every(Number.isInteger) || columns > 99 || rows > 26) throw new Error(`a perfboard has at most 99x26 holes, not ${size}`);
    return { kind: 'perfboard', columns, rows, ...(color === 'brown' && { brown: true }) };
  }],
  protoboard: [`a board to solder on whose holes are joined in strips. value is one of ${Object.keys(PROTOBOARDS).join(', ')}, and only when it matches: a 4x4 or 7x7 grid, or the layout of a half-size breadboard`, ({ value }) => ({ kind: 'protoboard', name: oneOf(value, Object.keys(PROTOBOARDS) as ProtoboardName[], 'value') })],
};

const LOOKS: [kind: string, looks: string][] = [
  ...Object.entries(PART_LOOKS),
  ...Object.entries(ITEM_LOOKS).map(([kind, [looks]]): [string, string] => [kind, looks]),
  ...Object.entries(DEVICE_LOOKS),
  ...Object.entries(BOARD_LOOKS).map(([kind, [looks]]): [string, string] => [kind, looks]),
];

const nullable = (type: string) => ({ anyOf: [{ type }, { type: 'null' }] });
/** JSON schema for one choice. */
export const CHOICE_SCHEMA = {
  type: 'object',
  properties: { kind: { type: 'string', enum: ['none', ...LOOKS.map(([kind]) => kind)] }, value: nullable('string'), size: nullable('string'), color: nullable('string'), pins: nullable('integer') },
  required: ['kind', 'value', 'size', 'color', 'pins'],
  additionalProperties: false,
};

/** What a model needs to know to make a choice. Say in your own prompt what to choose for. */
export const choicePrompt = `Choose the kind whose description fits how the real thing looks and mounts. Doing the same job is not enough: a surface-mount part is not its through-hole namesake. When nothing fits, kind is "none": no picture is better than a wrong one.
value, size, color and pins are null unless the kind asks for them. Use exactly the words and formats given. When a kind asks for pins or a size and you can't count or read it, give your best estimate: null there is refused.
${LOOKS.map(([kind, looks]) => `- ${kind}: ${looks}.`).join('\n')}`;

const has = <T extends object>(table: T, kind: string): kind is keyof T & string => Object.hasOwn(table, kind);

/** What to draw for a choice, or null for "none". Throws when it isn't a choice from the catalogue. */
export function readChoice(reply: unknown): Picture | null {
  const r = (reply ?? {}) as Partial<Record<keyof Choice, unknown>>;
  const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
  const choice: Choice = { kind: text(r.kind) ?? '', value: text(r.value), size: text(r.size), color: text(r.color)?.toLowerCase() ?? null, pins: typeof r.pins === 'number' ? r.pins : null };
  const { kind, pins } = choice;
  if (kind === 'none') return null;
  if (has(ITEM_LOOKS, kind)) return { item: ITEM_LOOKS[kind][1](choice) };
  if (has(DEVICE_LOOKS, kind)) return { device: kind };
  if (has(BOARD_LOOKS, kind)) return { board: BOARD_LOOKS[kind][1](choice) };
  if (!has(PART_LOOKS, kind)) throw new Error(`${kind || 'nothing'} is not a kind in the catalogue`);
  if (kind === 'chip' && between(pins, 4, 28) % 2) throw new Error(`a DIP chip has an even number of pins, not ${pins}`);
  if (kind === 'connector') between(pins, 1, 20);
  // A part's reader counts its pins by its holes.
  return { part: PARTS[kind].read({ ...choice, id: 'it', pins: null, holes: Array.from({ length: pins ?? 0 }, () => '') }) };
}
