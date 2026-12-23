// Can a model lay out a board? bun experiments/layout.ts <cases.json> <out dir>
// cases.json: [{ slug, idea, parts, board? }]. Each reply is checked, and its problems sent back, up to three times.
import { GUIDE_SCHEMA, guidePrompt, readGuide, themes, type Board } from '../src/index';
import { stepSvg } from '../src/static';

async function ask(prompt: string, board: Board): Promise<unknown> {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('CLAUDE')));
  const proc = Bun.spawn(
    ['claude', '-p', prompt, '--system-prompt', guidePrompt(board), '--json-schema', JSON.stringify(GUIDE_SCHEMA), '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--no-session-persistence'],
    { stdout: 'pipe', stderr: 'pipe', env },
  );
  const [out, err] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  let res: { structured_output?: unknown; result?: string; modelUsage?: object };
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

async function run({ slug, idea, parts, board = { kind: 'breadboard' } }: { slug: string; idea: string; parts: string; board?: Board }, out: string) {
  const task = `Project:\n${idea}\n\nParts I own:\n${parts}\n\nMake the ${board.kind} guide for its electronics.`;
  const rounds: { seconds: number; problems: string[] }[] = [];
  let prompt = task;
  for (let i = 0; i < 4; i++) {
    const start = Date.now();
    const reply = await ask(prompt, board);
    const { guide, problems } = readGuide(reply, board);
    rounds.push({ seconds: Math.round((Date.now() - start) / 1000), problems });
    await Bun.write(`${out}/${slug}-${i + 1}.json`, JSON.stringify(reply, null, 1));
    if (!problems.length) {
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
