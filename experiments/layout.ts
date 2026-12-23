// Can a model lay out a breadboard? bun experiments/layout.ts <cases.json> <out dir>
// cases.json: [{ slug, idea, parts }]. Each reply is checked, and its problems sent back, up to three times.
import { checkGuide, checkWiring, PINS, stepSvg, themes, type Guide, type Part } from '../src/index';

type Placed = { id: string; kind: Part['kind']; value: string | null; color: string | null; holes: string[] };
type Reply = { title: string; nets: string[][]; steps: { text: string; add: Placed[] }[] };

const nullable = { anyOf: [{ type: 'string' }, { type: 'null' }] };
const object = (properties: object) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const list = (items: object) => ({ type: 'array', items });
const strings = list({ type: 'string' });
const SCHEMA = object({
  title: { type: 'string' },
  nets: list(strings),
  steps: list(object({ text: { type: 'string' }, add: list(object({ id: { type: 'string' }, kind: { type: 'string', enum: Object.keys(PINS) }, value: nullable, color: nullable, holes: strings })) })),
});

const SYSTEM = `You turn an electronics project into a step-by-step breadboard guide for a beginner.
The board is a 30-column half-size breadboard drawn with row j at the top and row a at the bottom.
- Holes: "a1" to "j30". In each column, a-e are joined to each other, and f-j are joined to each other; the gap between e and f is not joined.
- Rails: "top+1".."top+30" are one joined strip, likewise "top-", "bottom+", "bottom-". The four rails are separate from each other. Rows top to bottom: top+, top-, j i h g f, gap, e d c b a, bottom+, bottom-.
- One leg per hole. Two legs that should connect go in different holes of the same strip.
Kinds that go on the board, with their holes in this pin order:
- resistor (pins 1, 2): ends 3 to 12 holes apart. value like "220Ω".
- ceramic (1, 2), electrolytic (+, -), led (A anode, K cathode), diode (A, K): legs 1 to 3 holes apart. value for capacitors; color for LEDs (red, green, blue, yellow, white).
- transistor (1, 2, 3): any TO-92 part, including sensors, in three neighbouring holes of one row, pin 1 first; left to right the flat side faces the viewer. value is its name.
- button (pins 1, 1, 2, 2): holes f, e of one column, then f, e two columns right, e.g. ["f5","e5","f7","e7"]. Pressing joins pin 1 to pin 2.
- wire (color red, black, blue, green, yellow, orange, white): two holes, or one hole and an off-board label.
Everything else (controller boards, LED rings, servos, encoders, panel switches, batteries) stays off the board. Reach each of its terminals with a wire whose other end is "@" plus a short label: "@Uno D9", "@Ring DIN". Such a wire runs straight off the nearest long edge from its hole, so give each one its own column on that side, counting rail holes, and prefer rows a, j and the rails.
Standing parts (LEDs, capacitors, TO-92) are drawn rising about 3 rows above their legs, so keep other holes out of that space where you can.
nets: the circuit you intend, decided before you place anything. Each net lists everything joined together, as "id.pin" ("R1.1", "D1.A", "C1.+", "S1.2") and off-board labels ("@Uno GND"). List every pin except wires. Off-board terminals that must share ground or power belong in one net.
steps: 3 to 8 steps, each adding a few related parts, with short instructions that name what to find and which way round it goes. The last step says how to power and test it.
Use only the parts given. Plain language, no markdown.`;

async function ask(prompt: string): Promise<Reply> {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('CLAUDE')));
  const proc = Bun.spawn(
    ['claude', '-p', prompt, '--system-prompt', SYSTEM, '--json-schema', JSON.stringify(SCHEMA), '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--no-session-persistence'],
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
    case 'ceramic': case 'electrolytic': return { kind: p.kind, value };
    case 'diode': case 'transistor': return { kind: p.kind, name: value };
    case 'button': return { kind: p.kind };
    default: return { kind: p.kind, color: p.color } as Part;
  }
};
const toGuide = (r: Reply): Guide => ({ title: r.title, steps: r.steps.map((s) => ({ text: s.text, add: s.add.map((p) => ({ id: p.id, part: toPart(p), holes: p.holes })) })) });

async function run({ slug, idea, parts }: { slug: string; idea: string; parts: string }, out: string) {
  const task = `Project:\n${idea}\n\nParts I own:\n${parts}\n\nMake the breadboard guide for its electronics (a prototype, even if the final build is soldered).`;
  const rounds: { seconds: number; problems: string[] }[] = [];
  let prompt = task;
  for (let i = 0; i < 4; i++) {
    const start = Date.now();
    const reply = await ask(prompt);
    const guide = toGuide(reply);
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
