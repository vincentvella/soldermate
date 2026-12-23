import { describe, drawPart, n, PITCH, pinCount, svg, themes, type DrawOptions, type Part, type Point, type Theme } from './draw.js';

/**
 * Holes on a 30-column breadboard: "a1" to "j30" (a at the bottom), and the rails "top+1", "top-1", "bottom+1", "bottom-1".
 * Give them in the part's pin order.
 */
export type Placement = { part: Part; holes: string[] };
export type Step = { text: string; add?: Placement[] };
export type Guide = { title: string; steps: Step[] };

const COLUMNS = 30;
const ROWS: Record<string, number> = { 'top+': 0, 'top-': 1, j: 3, i: 4, h: 5, g: 6, f: 7, e: 10, d: 11, c: 12, b: 13, a: 14, 'bottom+': 16, 'bottom-': 17 };

/** Where a hole is, and which holes the board already joins it to; null when the board has no such hole. */
function findHole(name: string): (Point & { net: string }) | null {
  const m = name.match(/^([a-j]|top[+-]|bottom[+-])([1-9]\d?)$/);
  const column = Number(m?.[2]);
  if (!m || column > COLUMNS) return null;
  const row = m[1]!;
  const net = row.length > 1 ? row : `${row < 'f' ? 'lower' : 'upper'} ${column}`;
  return { x: column * PITCH, y: ROWS[row]! * PITCH, net };
}

/** Mistakes that would stop the build from going together, as sentences; empty when there are none. Not a circuit check. */
export function checkGuide(guide: Guide): string[] {
  const problems: string[] = [];
  const taken = new Map<string, string>();
  guide.steps.forEach((step, i) => {
    for (const { part, holes } of step.add ?? []) {
      const what = `Step ${i + 1}: ${describe(part)}`;
      if (holes.length !== pinCount(part)) problems.push(`${what} needs ${pinCount(part)} holes, got ${holes.length}`);
      const nets = new Set<string>();
      for (const name of holes) {
        const hole = findHole(name);
        if (!hole) {
          problems.push(`${what} uses ${name}, which is not on the board`);
          continue;
        }
        if (taken.has(name)) problems.push(`${what} uses ${name}, already taken by the ${taken.get(name)}`);
        else taken.set(name, describe(part));
        if (nets.has(hole.net)) problems.push(`${what} has two pins in the same connected row (${name})`);
        nets.add(hole.net);
      }
    }
  });
  return problems;
}

function board(theme: Theme) {
  const width = (COLUMNS + 1) * PITCH;
  const text = (s: string, x: number, y: number, fill = theme.text) =>
    `<text x="${n(x)}" y="${n(y + 0.5)}" font-family="Helvetica, Arial, sans-serif" font-size="1.4" text-anchor="middle" fill="${fill}">${s}</text>`;
  const parts = [`<rect x="0" y="${-PITCH}" width="${n(width)}" height="${n(19 * PITCH)}" rx="1.5" fill="${theme.board}" stroke="${theme.outline}" stroke-width="0.2"/>`];
  let holes = '';
  for (const [row, at] of Object.entries(ROWS)) {
    const y = at * PITCH;
    for (let c = 1; c <= COLUMNS; c++) holes += `M${n(c * PITCH - 0.4)} ${n(y - 0.4)}h0.8v0.8h-0.8z`;
    const color = row.endsWith('+') ? theme.plus : row.endsWith('-') ? theme.minus : theme.text;
    const mark = row.endsWith('-') ? '−' : row.slice(-1);
    parts.push(text(mark, 1.1, y, color), text(mark, width - 1.1, y, color));
    if (row.length > 1) {
      const rule = n(y + (row.endsWith('+') ? -1.2 : 1.2));
      parts.push(`<path d="M${PITCH} ${rule}H${n(COLUMNS * PITCH)}" stroke="${color}" stroke-width="0.25"/>`);
    }
  }
  for (let c = 5; c <= COLUMNS; c += 5) parts.push(text(String(c), c * PITCH, 2 * PITCH + 0.3), text(String(c), c * PITCH, 15 * PITCH - 0.3));
  parts.push(`<path d="${holes}" fill="${theme.hole}"/>`);
  return parts.join('');
}

/** The board as it looks after a step (counting from 0): this step's parts solid with their holes ringed, earlier ones faded. */
export function stepSvg(guide: Guide, index: number, { theme = themes.auto, scale = 10 }: DrawOptions = {}): string {
  const step = guide.steps[index];
  if (!step) throw new RangeError(`${guide.title} has no step ${index}`);
  const place = ({ part, holes }: Placement) => {
    const pins = holes.map((name) => {
      const hole = findHole(name);
      if (!hole) throw new RangeError(`No hole ${name} on the board`);
      return hole;
    });
    if (pins.length !== pinCount(part)) throw new RangeError(`${describe(part)} needs ${pinCount(part)} holes`);
    return { drawn: drawPart(part, pins, theme), pins };
  };
  const before = guide.steps.slice(0, index).flatMap((s) => s.add ?? []).map(place);
  const now = (step.add ?? []).map(place);
  const fade = now.length ? ' opacity="0.45"' : ''; // a step that adds nothing shows the finished board
  const rings = now
    .flatMap((p) => p.pins)
    .map((p) => `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="1.05" fill="none" stroke="${theme.accent}" stroke-width="0.4"/>`)
    .join('');
  return svg(-0.2, -PITCH - 0.2, (COLUMNS + 1) * PITCH + 0.4, 19 * PITCH + 0.4, scale, `${guide.title}, step ${index + 1}: ${step.text}`,
    `${board(theme)}<g${fade}>${before.map((p) => p.drawn).join('')}</g>${now.map((p) => p.drawn).join('')}${rings}`);
}

/** Everything the guide uses, counted, for the "you will need" page. */
export function partsList(guide: Guide): { part: Part; quantity: number }[] {
  const list = new Map<string, { part: Part; quantity: number }>();
  for (const { part } of guide.steps.flatMap((s) => s.add ?? [])) {
    const entry = list.get(describe(part));
    if (entry) entry.quantity++;
    else list.set(describe(part), { part, quantity: 1 });
  }
  return [...list.values()];
}
