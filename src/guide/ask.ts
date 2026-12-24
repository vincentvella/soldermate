import { BREADBOARDS } from '../boards/breadboard.js';
import { isSoldered, type Board } from '../boards/index.js';
import { PROTOBOARDS } from '../boards/protoboard.js';
import type { DeviceDefinition } from '../devices/define.js';
import { DEVICES, type Device, type DeviceKind } from '../devices/index.js';
import type { ModuleDefinition } from '../modules/define.js';
import { MODULES } from '../modules/index.js';
import { oneOf, type PartDefinition, type Placed } from '../parts/define.js';
import { PARTS, type Part } from '../parts/index.js';
import { checkGuide, checkWiring } from './check.js';
import type { Guide } from './model.js';

// Everything needed to have a language model write a guide: a JSON schema for its reply, a system prompt that explains the
// board and parts, and a reader that turns the reply into a guide and lists what is wrong with it.

const KINDS = [...Object.keys(PARTS), 'underwire'];
const nullable = { anyOf: [{ type: 'string' }, { type: 'null' }] };
const object = (properties: object) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const list = (items: object) => ({ type: 'array', items });
const strings = list({ type: 'string' });
/** JSON schema for the model's reply. */
export const GUIDE_SCHEMA = object({
  title: { type: 'string' },
  devices: list(object({ id: { type: 'string' }, kind: { type: 'string', enum: [...Object.keys(DEVICES), 'other'] }, name: nullable, pads: { anyOf: [strings, { type: 'null' }] } })),
  nets: list(strings),
  steps: list(object({ text: { type: 'string' }, add: list(object({ id: { type: 'string' }, kind: { type: 'string', enum: KINDS }, value: nullable, size: nullable, color: nullable, pins: { anyOf: [strings, { type: 'null' }] }, holes: strings })) })),
});

/** Boards that differ only in name are listed once. */
const MODULE_KINDS = [...new Set<ModuleDefinition>(Object.values(MODULES))].map((m) => ({ m, names: Object.entries(MODULES).flatMap(([name, d]) => (d === m ? [`"${name}"`] : [])).join(' or ') }));

/** Where a controller's two rows of pins go when it is plugged in across the gap, on its side with its first pin at the lower left. */
const plugged = MODULE_KINDS.filter(({ m }) => m.pins.length >= 14).map(({ names, m }) => {
  const half = m.pins.length / 2;
  const across = m.pins[half]!.x;
  const low = across > 7 ? 'a' : 'c';
  const high = 'fghij'[across - 3 - 'edcba'.indexOf(low)]!; // f is 3 holes from e
  const run = (row: string, pins: ModuleDefinition['pins']) => `${row}1 to ${row}${half} are ${pins.map((p) => p.name).join(', ')}`;
  return `  ${names}, ${half} columns: ${run(low, m.pins.slice(0, half))}; then ${run(high, m.pins.slice(half))}. ${m.note ?? ''}`;
});

const breadboard = ({ columns, rails }: { columns: number; rails: boolean }) => `The board is a ${columns}-column breadboard drawn with row j at the top and row a at the bottom.
- Holes: "a1" to "j${columns}". In each column, a-e are joined to each other, and f-j are joined to each other; the gap between e and f is not joined.
${rails ? `- Rails: "top+1".."top+${columns}" are one joined strip, likewise "top-", "bottom+", "bottom-". The four rails are separate from each other. Rows top to bottom: top+, top-, j i h g f, gap, e d c b a, bottom+, bottom-.` : '- It has no power rails. Rows top to bottom: j i h g f, gap, e d c b a.'}
- One leg per hole. Two legs that should connect go in different holes of the same strip.
- A button goes in holes f, e of one column, then f, e two columns right, e.g. ["f5","e5","f7","e7"].
- Standing parts (LEDs, capacitors, TO-92) are drawn rising about 3 rows above their legs, so keep other holes out of that space where you can.
- module: a controller board plugged in across the gap; value is its exact name. Give every pin a hole, in this order. It may move along the board, but stays in these rows:
${plugged.join('\n')}
- A plugged-in controller covers the rows between its pins. Reach a pin through the free holes of its column, outside the board; where there are none, that pin can't be used.
- Any other controller stays off the board. Do not use other modules, underwire or trace.`;

/** What a board that is soldered on looks like, then how to work on one. */
function solderBoard(board: Exclude<Board, { kind: 'breadboard' }>): string {
  const { columns, rows } = board.kind === 'perfboard' ? board : { columns: PROTOBOARDS[board.name].columns, rows: PROTOBOARDS[board.name].rows.length };
  const joined = board.kind === 'perfboard'
    ? '- Every hole is separate: nothing is joined until you join it underneath. One leg or wire end per hole.\n- Leave a free hole at each corner for mounting screws.'
    : `- Some holes are already joined by copper strips. ${PROTOBOARDS[board.name].about} Everything else is separate until you join it.
- Use the strips for as many joints as you can. One leg or wire end per hole; legs that should connect go in different holes of the same strip, and legs that should not must be in different strips.
- The real board has no letters or numbers printed on it, so in step 1 say to mark column 1 and row a.`;
  return `The board is a ${board.kind} with ${columns} columns (1 to ${columns}, left to right) and ${rows} rows (a at the bottom to ${String.fromCharCode(96 + rows)} at the top), seen from the parts side. Holes are 2.54mm apart, named like "c2".
${joined}
${SOLDERING}`;
}

const SOLDERING = `- trace: bare wire and solder on the underside. holes are its corners, each run straight along a row or column. It joins EVERY hole it passes over, including any legs there, so route it around holes that belong to other nets. Two traces that cross are joined.
- underwire: insulated wire on the underside from one hole to another, soldered to pads that already hold a leg. It joins only its two ends, so use it to cross other traces. Has a color.
- Each step works on one side only: either parts and wires on top, or traces and underwires beneath. Put an underside step after the parts it joins.
- Put at most 4 traces and underwires in one step, those of one job together: grounds, then power, then signals. The drawing numbers them 1, 2, 3 in the order you add them, and the exact holes are listed for the reader, so say in the text what each number connects and why ("1 joins every ground") instead of repeating holes. In the first such step also say how: turn the board over like a page, lay bare wire or a leg you cut off along the path, solder it at each ringed hole, and trim it.
- Bodies must not touch, and no leg may use a hole under another part's body. Seen from above: resistor 6.6 x 2mm along its length, LED 5mm round, TO-92 4.6 x 3.6mm, button 6 x 6mm, electrolytic its can diameter centred between its legs, power-transistor 10 x 4.4mm, sot23-adapter 8 x 2.5mm, chip 6.4mm by 2.54mm per pin pair, connector 6mm deep and about 2.5mm longer each end than its pins.
- A button takes a hole, the hole 3 rows below, then the same two holes 2 columns right.
- module: value is its exact name; holes in the pin order given. Offsets are (columns right, rows DOWN) from the first pin, and the whole part may be turned in quarter turns but not mirrored:
${MODULE_KINDS.map(({ names, m }) => `  ${names}, body ${m.size.join(' x ')}mm centred on its pins: ${m.pins.map((p) => `${p.name} (${p.x},${p.y})`).join(', ')}. ${m.note ?? ''}`).join('\n')}
- Keep the layout compact, with short traces.`;

/** System prompt for one board. The user prompt is yours: the project, and the parts to use. */
export const guidePrompt = (board: Board) => `You turn an electronics project into a step-by-step guide for a beginner who is ${isSoldered(board) ? `soldering it on ${board.kind}` : 'building it on a breadboard'}.
${board.kind === 'breadboard' ? breadboard(BREADBOARDS[board.size ?? 'half']) : solderBoard(board)}
Kinds, with their holes in this pin order:
${Object.entries(PARTS as Record<string, PartDefinition<Part>>).flatMap(([kind, { ask }]) => (ask ? [`- ${kind} ${ask}`] : [])).join('\n')}
size, color and pins are null unless the kind says otherwise.
Put a part on the board whenever one of these kinds can draw it.
Everything that is not one of these stays off the board. List each such thing in devices with a short id, and its kind:
${Object.entries(DEVICES as Record<string, DeviceDefinition>).map(([kind, d]) => `- ${kind}: pads ${d.pads.map((p) => p.name).join(', ')}${d.about ? `. ${d.about}` : ''}`).join('\n')}
- other: anything else; give its name and the pads you use. (name and pads are null for the kinds above.)
A wire reaches a device's pad with "@", the id and the pad: "@Ring DI". One end may be a hole, or both ends may be pads when two devices connect directly.
Each device is drawn beside the long edge nearest most of its wires, and its wires leave over that edge, so keep one device's wires in the same half of the board, in holes near the edge, each in its own column.
nets: the circuit you intend, decided before you place anything. Each net lists everything joined together, as "id.pin" ("R1.1", "D1.A", "C1.+", "S1.2", "U1.GND") and off-board labels ("@Ring GND"). List every pin that is used, except wires, underwires and traces. Off-board terminals that must share ground or power belong in one net.
steps: 3 to 12 steps, each adding a few related parts, with short instructions that name what to find and which way round it goes. The last step says how to check, power and test it.
Use only the parts given. If the project assumes something they don't own, say so in the step. Plain language, no markdown.`;

function readPart(placed: Placed): Part {
  const kind = placed.kind === 'underwire' ? 'wire' : placed.kind;
  if (!Object.hasOwn(PARTS, kind)) throw new Error(`${placed.id} is an unknown kind, ${placed.kind}`);
  return PARTS[kind as keyof typeof PARTS].read(placed);
}

/**
 * Reads a reply that follows `GUIDE_SCHEMA`. `problems` is empty when the guide goes together and matches the circuit the
 * model said it meant; otherwise send them back and ask again. Throws when the reply isn't the right shape at all.
 */
export function readGuide(reply: unknown, board: Board): { guide: Guide; problems: string[] } {
  const r = reply as Reply;
  if (!r || !Array.isArray(r.steps) || !Array.isArray(r.nets) || !Array.isArray(r.devices)) throw new Error('The reply is not a guide');
  const devices = r.devices.map((d): Device => (d.kind === 'other' ? { id: d.id, kind: 'other', name: d.name ?? d.id, pads: d.pads ?? [] } : { id: d.id, kind: oneOf(d.kind, Object.keys(DEVICES) as DeviceKind[], `${d.id}'s kind`) }));
  const guide: Guide = { title: r.title, board, devices, steps: [] };
  try {
    guide.steps = r.steps.map((s) => ({ text: s.text, add: s.add.map((p) => ({ id: p.id, part: readPart(p), holes: p.holes })) }));
  } catch (e) {
    return { guide, problems: [e instanceof Error ? e.message : String(e)] };
  }
  const fit = checkGuide(guide);
  return { guide, problems: fit.length ? fit : checkWiring(guide, r.nets) };
}
type Reply = { title: string; devices: { id: string; kind: string; name: string | null; pads: string[] | null }[]; nets: string[][]; steps: { text: string; add: Placed[] }[] };
