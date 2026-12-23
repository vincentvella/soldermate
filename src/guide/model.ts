import type { Board } from '../boards/index.js';
import type { Device } from '../devices/index.js';
import { describe, type Part } from '../parts/index.js';
import type { WireColor } from '../shapes.js';

/** Give holes in the part's pin order. One end of a wire can instead be off the board: "@" and a
 * label, like "@Uno D9". When the label is a device's id and pad, the wire runs to a drawing of it, and may join two devices. */
export type Placement = { part: Part; holes: string[]; /** Names the part for `checkWiring`, like "R1". */ id?: string };
/** On a perfboard a step works on one side: parts and wires on top, or traces and `under` wires beneath. */
export type Step = { text: string; add?: Placement[] };
/** The work on one board. A project with two boards is two guides. */
export type Guide = { title: string; /** A half-size breadboard when left out. */ board?: Board; /** What the board is wired to. */ devices?: Device[]; steps: Step[] };

export const isOffBoard = (name: string) => /^@\S/.test(name);
/** Whether it goes beneath a perfboard. */
export const isUnder = (part: Part) => part.kind === 'trace' || (part.kind === 'wire' && part.under === true);
/** The wires that leave the board. */
export const wiring = (placed: Placement[]): Wiring[] => placed.flatMap(({ part, holes }) => (part.kind === 'wire' && holes.some(isOffBoard) ? [{ color: part.color, ends: holes }] : []));
export const placements = (guide: Guide) => guide.steps.flatMap((s) => s.add ?? []);

export type Wiring = { color: WireColor; ends: string[] };

/** Everything the guide uses, counted, for the "you will need" page. */
export function partsList(guide: Guide): { part: Part; quantity: number }[] {
  const list = new Map<string, { part: Part; quantity: number }>();
  for (const { part } of placements(guide)) {
    if (part.kind === 'trace') continue;
    const entry = list.get(describe(part));
    if (entry) entry.quantity++;
    else list.set(describe(part), { part, quantity: 1 });
  }
  return [...list.values()];
}
