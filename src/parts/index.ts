import type { PartDefinition } from './define.js';
import { breakout } from './breakout.js';
import { button } from './button.js';
import { buzzer } from './buzzer.js';
import { ceramic } from './ceramic.js';
import { chip } from './chip.js';
import { connector } from './connector.js';
import { diode } from './diode.js';
import { electrolytic } from './electrolytic.js';
import { led } from './led.js';
import { module } from './module.js';
import { photoresistor } from './photoresistor.js';
import { polyfuse } from './polyfuse.js';
import { powerTransistor } from './power-transistor.js';
import { resistor } from './resistor.js';
import { rgbLed } from './rgb-led.js';
import { slideSwitch } from './slide-switch.js';
import { sot23Adapter } from './sot23-adapter.js';
import { thermistor } from './thermistor.js';
import { trace } from './trace.js';
import { transistor } from './transistor.js';
import { trimmer } from './trimmer.js';
import { wire } from './wire.js';

/** Every kind of part. Each key is the `kind` its definition draws. */
export const PARTS = {
  resistor,
  ceramic,
  electrolytic,
  led,
  'rgb-led': rgbLed,
  diode,
  transistor,
  'power-transistor': powerTransistor,
  'sot23-adapter': sot23Adapter,
  chip,
  connector,
  button,
  'slide-switch': slideSwitch,
  trimmer,
  photoresistor,
  thermistor,
  buzzer,
  polyfuse,
  wire,
  breakout,
  module,
  trace,
};
export type PartKind = keyof typeof PARTS;

type PartOf<D> = D extends PartDefinition<infer P> ? P : never;
/** Pins are in the order each part lists them, which is also the order of `holes` in a guide. */
export type Part = PartOf<(typeof PARTS)[PartKind]>;

/** A part's own definition. TypeScript can't tell that the kind picks the matching one, hence the cast. */
export const definition = (part: Part) => PARTS[part.kind] as unknown as PartDefinition<Part>;

export const describe = (part: Part) => definition(part).describe(part);
export const pinNames = (part: Part) => definition(part).pins(part);
