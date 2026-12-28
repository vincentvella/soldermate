import type { ItemDefinition } from './define.js';
import { barrelCable } from './barrel-cable.js';
import { batterySnap } from './battery-snap.js';
import { cableTie } from './cable-tie.js';
import { crimpTerminal } from './crimp-terminal.js';
import { flux } from './flux.js';
import { heatShrink } from './heat-shrink.js';
import { jstHousing } from './jst-housing.js';
import { jumperWires } from './jumper-wires.js';
import { knob } from './knob.js';
import { microUsbSocket } from './micro-usb-socket.js';
import { nut } from './nut.js';
import { plugCable } from './plug-cable.js';
import { screw } from './screw.js';
import { smdButton } from './smd-button.js';
import { sot23 } from './sot23.js';
import { wallAdapter } from './wall-adapter.js';
import { washer } from './washer.js';

/** Every item. Each key is the `kind` its definition draws. A model writing a guide is never offered these; one choosing a drawing is, in `src/choose.ts`. */
export const ITEMS = {
  screw,
  nut,
  washer,
  'heat-shrink': heatShrink,
  'cable-tie': cableTie,
  knob,
  flux,
  'wall-adapter': wallAdapter,
  'battery-snap': batterySnap,
  'barrel-cable': barrelCable,
  'jumper-wires': jumperWires,
  'jst-housing': jstHousing,
  'crimp-terminal': crimpTerminal,
  'plug-cable': plugCable,
  sot23,
  'smd-button': smdButton,
  'micro-usb-socket': microUsbSocket,
};
export type ItemKind = keyof typeof ITEMS;

type ItemOf<D> = D extends ItemDefinition<infer I> ? I : never;
export type Item = ItemOf<(typeof ITEMS)[ItemKind]>;

/** An item's own definition. TypeScript can't tell that the kind picks the matching one, hence the cast. */
export const itemDefinition = (item: Item) => ITEMS[item.kind] as unknown as ItemDefinition<Item>;
export const describeItem = (item: Item) => itemDefinition(item).describe(item);
