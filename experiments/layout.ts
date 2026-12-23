// Can a model lay out a board? bun experiments/layout.ts <cases.json> <out dir>
// cases.json: [{ slug, idea, parts, board? }]. Each reply is checked, and its problems sent back, up to three times.
import { checkGuide, checkWiring, DEVICES, MODULES, stepSvg, themes, type Board, type Device, type Guide, type Part } from '../src/index';

type Placed = { id: string; kind: Part['kind'] | 'underwire'; value: string | null; size: string | null; color: string | null; holes: string[] };
type Reply = { title: string; devices: { id: string; kind: Device['kind']; name: string | null; pads: string[] | null }[]; nets: string[][]; steps: { text: string; add: Placed[] }[] };

const KINDS = ['resistor', 'ceramic', 'electrolytic', 'led', 'diode', 'transistor', 'button', 'wire', 'module', 'underwire', 'trace'];
const nullable = { anyOf: [{ type: 'string' }, { type: 'null' }] };
const object = (properties: object) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const list = (items: object) => ({ type: 'array', items });
const strings = list({ type: 'string' });
const SCHEMA = object({
  title: { type: 'string' },
  devices: list(object({ id: { type: 'string' }, kind: { type: 'string', enum: [...Object.keys(DEVICES), 'other'] }, name: nullable, pads: { anyOf: [strings, { type: 'null' }] } })),
  nets: list(strings),
  steps: list(object({ text: { type: 'string' }, add: list(object({ id: { type: 'string' }, kind: { type: 'string', enum: KINDS }, value: nullable, size: nullable, color: nullable, holes: strings })) })),
});

const BREADBOARD = `The board is a 30-column half-size breadboard drawn with row j at the top and row a at the bottom.
- Holes: "a1" to "j30". In each column, a-e are joined to each other, and f-j are joined to each other; the gap between e and f is not joined.
- Rails: "top+1".."top+30" are one joined strip, likewise "top-", "bottom+", "bottom-". The four rails are separate from each other. Rows top to bottom: top+, top-, j i h g f, gap, e d c b a, bottom+, bottom-.
- One leg per hole. Two legs that should connect go in different holes of the same strip.
- A button goes in holes f, e of one column, then f, e two columns right, e.g. ["f5","e5","f7","e7"].
- Standing parts (LEDs, capacitors, TO-92) are drawn rising about 3 rows above their legs, so keep other holes out of that space where you can.
- Controller boards stay off the board. Do not use the kinds module, underwire or trace.`;

const perfboard = (columns: number, rows: number) => `The board is a perfboard with ${columns} columns (1 to ${columns}, left to right) and ${rows} rows (a at the bottom to ${String.fromCharCode(96 + rows)} at the top), seen from the parts side. Holes are 2.54mm apart, named like "c12".
- Every hole is separate: nothing is joined until you join it underneath. One leg or wire end per hole.
- trace: bare wire and solder on the underside. holes are its corners, each run straight along a row or column. It joins EVERY hole it passes over, including any legs there, so route it around holes that belong to other nets. Two traces that cross are joined.
- underwire: insulated wire on the underside from one hole to another, soldered to pads that already hold a leg. It joins only its two ends, so use it to cross other traces. Has a color.
- Each step works on one side only: either parts and wires on top, or traces and underwires beneath. Put an underside step after the parts it joins.
- Bodies must not touch, and no leg may use a hole under another part's body. Seen from above: resistor 6.6 x 2mm along its length, LED 5mm round, TO-92 4.6 x 3.6mm, button 6 x 6mm, electrolytic its can diameter centred between its legs.
- A button takes a hole, the hole 3 rows below, then the same two holes 2 columns right.
- module: value is its exact name; holes in the pin order given. Offsets are (columns right, rows DOWN) from the first pin, and the whole part may be turned in quarter turns but not mirrored:
${Object.entries(MODULES).map(([name, m]) => `  "${name}", body ${m.size.join(' x ')}mm centred on its pins: ${m.pins.map((p) => `${p.name} (${p.x},${p.y})`).join(', ')}`).join('\n')}
  The XIAO's USB end is above D0 and 5V: face it off a board edge. The EC11's 2 side lugs fit no holes, so tell the builder to snip or bend them flat, and that its switch pins need easing 0.7mm outward.
- Keep the layout compact, with short traces. Leave a free hole at each corner for mounting screws.`;

const system = (board: Board) => `You turn an electronics project into a step-by-step guide for a beginner who is ${board.kind === 'breadboard' ? 'building it on a breadboard' : 'soldering it on perfboard'}.
${board.kind === 'breadboard' ? BREADBOARD : perfboard(board.columns, board.rows)}
Kinds, with their holes in this pin order:
- resistor (pins 1, 2): ends 3 to 12 holes apart. value like "220Ω".
- ceramic (1, 2), electrolytic (+, -), led (A anode, K cathode), diode (A, K): legs 1 to 3 holes apart. value for capacitors, and size like "10x16" (can mm) for electrolytics; color for LEDs (red, green, blue, yellow, white).
- transistor (1, 2, 3): any TO-92 part, including sensors, in three neighbouring holes of one row, pin 1 first; left to right the flat side faces the viewer. value is its name.
- button (pins 1, 1, 2, 2): pressing joins pin 1 to pin 2.
- wire (color red, black, blue, green, yellow, orange, white): two holes, or one hole and an off-board label.
Everything that is not one of these stays off the board. List each such thing in devices with a short id, and its kind:
${Object.entries(DEVICES).map(([kind, d]) => `- ${kind}: pads ${d.pads.map((p) => p.name).join(', ')}`).join('\n')}
- other: anything else; give its name and the pads you use. (name and pads are null for the kinds above.)
A wire reaches a device's pad with "@", the id and the pad: "@Ring DI". One end may be a hole, or both ends may be pads when two devices connect directly.
Each device is drawn beside the long edge nearest most of its wires, and its wires leave over that edge, so keep one device's wires in the same half of the board, in holes near the edge, each in its own column.
nets: the circuit you intend, decided before you place anything. Each net lists everything joined together, as "id.pin" ("R1.1", "D1.A", "C1.+", "S1.2", "U1.GND") and off-board labels ("@Ring GND"). List every pin that is used, except wires, underwires and traces. Off-board terminals that must share ground or power belong in one net.
steps: 3 to 9 steps, each adding a few related parts, with short instructions that name what to find and which way round it goes. The last step says how to check, power and test it.
Use only the parts given. If the project assumes something they don't own, say so in the step. Plain language, no markdown.`;

async function ask(prompt: string, board: Board): Promise<Reply> {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('CLAUDE')));
  const proc = Bun.spawn(
    ['claude', '-p', prompt, '--system-prompt', system(board), '--json-schema', JSON.stringify(SCHEMA), '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--no-session-persistence'],
    { stdout: 'pipe', stderr: 'pipe', env },
  );
  const [out, err] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  let res: { structured_output?: Reply; result?: string; modelUsage?: object };
  try {
    res = JSON.parse(out);
  } catch {
    throw new Error(`claude failed: ${(err || out).slice(0, 300)}`);
  }
  if (!res.structured_output) throw new Error(`no structured output: ${res.result?.slice(0, 300)}`);
  models.add(Object.keys(res.modelUsage ?? {}).join('+'));
  return res.structured_output;
}
const models = new Set<string>();

const toPart = (p: Placed): Part => {
  const value = p.value ?? '';
  switch (p.kind) {
    case 'resistor': return { kind: p.kind, value, digits: 3 };
    case 'ceramic': return { kind: p.kind, value };
    case 'electrolytic': {
      const [diameter, height] = (p.size?.match(/[\d.]+/g) ?? []).map(Number);
      return { kind: p.kind, value, ...(diameter && height ? { diameter, height } : {}) };
    }
    case 'module':
      if (!(value in MODULES)) throw new Error(`unknown module ${value}`);
      return { kind: p.kind, name: value as keyof typeof MODULES };
    case 'trace': return { kind: p.kind };
    case 'underwire': return { kind: 'wire', color: p.color, under: true } as Part;
    case 'diode': case 'transistor': return { kind: p.kind, name: value };
    case 'button': return { kind: p.kind };
    default: return { kind: p.kind, color: p.color } as Part;
  }
};
const toGuide = (r: Reply, board: Board): Guide => ({ title: r.title, board, devices: r.devices.map((d): Device => (d.kind === 'other' ? { id: d.id, kind: d.kind, name: d.name ?? d.id, pads: d.pads ?? [] } : { id: d.id, kind: d.kind })), steps: r.steps.map((s) => ({ text: s.text, add: s.add.map((p) => ({ id: p.id, part: toPart(p), holes: p.holes })) })) });

async function run({ slug, idea, parts, board = { kind: 'breadboard' } }: { slug: string; idea: string; parts: string; board?: Board }, out: string) {
  const task = `Project:\n${idea}\n\nParts I own:\n${parts}\n\nMake the ${board.kind} guide for its electronics.`;
  const rounds: { seconds: number; problems: string[] }[] = [];
  let prompt = task;
  for (let i = 0; i < 4; i++) {
    const start = Date.now();
    const reply = await ask(prompt, board);
    const guide = toGuide(reply, board);
    const fit = checkGuide(guide);
    const problems = fit.length ? fit : checkWiring(guide, reply.nets);
    rounds.push({ seconds: Math.round((Date.now() - start) / 1000), problems });
    await Bun.write(`${out}/${slug}-${i + 1}.json`, JSON.stringify(reply, null, 1));
    if (!fit.length) {
      const pages = guide.steps.map((s, n) => `<h2>${n + 1}</h2><p>${Bun.escapeHTML(s.text)}</p>${stepSvg(guide, n, { theme: themes.light })}`);
      const finished = stepSvg({ ...guide, steps: [...guide.steps, { text: 'Finished' }] }, guide.steps.length, { theme: themes.light });
      await Bun.write(`${out}/${slug}.html`, `<!doctype html><meta charset="utf-8"><body style="font:16px system-ui;margin:20px"><h1>${Bun.escapeHTML(guide.title)}</h1><div id="finished">${finished}</div>${pages.join('')}`);
    }
    if (!problems.length) break;
    prompt = `${task}\n\nYour last attempt:\n${JSON.stringify(reply)}\n\nA checker found these problems. Fix them and return the whole guide:\n- ${problems.join('\n- ')}`;
  }
  return { slug, rounds };
}

const [casesPath, out] = process.argv.slice(2);
if (!casesPath || !out) throw new Error('usage: bun experiments/layout.ts <cases.json> <out dir>');
const cases = await Bun.file(casesPath).json();
const results = await Promise.all(cases.map((c: Parameters<typeof run>[0]) => run(c, out).catch((e) => ({ slug: c.slug, error: String(e) }))));
await Bun.write(`${out}/results.json`, JSON.stringify(results, null, 1));
console.log(JSON.stringify(results, null, 1), [...models]);
