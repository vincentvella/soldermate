import { describe, drawPart, escape, n, PINS, PITCH, pinCount, svg, themes, type DrawOptions, type Part, type Point, type Theme } from './draw.js';

/**
 * Holes on a 30-column breadboard: "a1" to "j30" (a at the bottom), and the rails "top+1", "top-1", "bottom+1", "bottom-1".
 * Give them in the part's pin order. One end of a wire can instead be off the board: "@" and a label, like "@Uno D9".
 */
export type Placement = { part: Part; holes: string[]; /** Names the part for `checkWiring`, like "R1". */ id?: string };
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

const isOffBoard = (name: string) => /^@\S/.test(name);
const LOWER_HALF = 8.5 * PITCH;

/** Why the part can't physically sit in these holes, or null. */
function misfit(part: Part, pins: Point[]): string | null {
  const [a, b, c, d] = pins as [Point, Point, Point?, Point?];
  const apart = Math.hypot(b.x - a.x, b.y - a.y) / PITCH;
  switch (part.kind) {
    case 'wire':
      return null;
    case 'resistor':
    case 'diode':
      return apart < 2.99 || apart > 12 ? 'needs its ends 3 to 12 holes apart' : null;
    case 'ceramic':
    case 'electrolytic':
    case 'led':
      return apart > 3.01 ? 'needs its legs within 3 holes of each other' : null;
    case 'transistor':
      return a.y === b.y && b.y === c!.y && Math.abs(b.x - a.x - (c!.x - b.x)) < 0.01 && apart < 1.01 ? null : 'needs three neighbouring holes in one row';
    case 'button': {
      const fits = a.x === b.x && c!.x === d!.x && a.y === c!.y && b.y === d!.y && a.y === ROWS.f! * PITCH && b.y === ROWS.e! * PITCH && Math.abs(c!.x - a.x - 2 * PITCH) < 0.01;
      return fits ? null : 'must cross the gap: f and e of one column, then f and e two columns to the right';
    }
  }
}

/** Mistakes that would stop the build from going together, as sentences; empty when there are none. Not a circuit check. */
export function checkGuide(guide: Guide): string[] {
  const problems: string[] = [];
  const taken = new Map<string, string>();
  const exits = new Map<string, string>();
  guide.steps.forEach((step, i) => {
    for (const { part, holes } of step.add ?? []) {
      const what = `Step ${i + 1}: ${describe(part)}`;
      if (holes.length !== pinCount(part)) problems.push(`${what} needs ${pinCount(part)} holes, got ${holes.length}`);
      const nets = new Set<string>();
      const pins: Point[] = [];
      const offBoard = holes.filter(isOffBoard);
      if (offBoard.length && (part.kind !== 'wire' || offBoard.length > 1)) problems.push(`${what} must be on the board; only one end of a wire can be off it`);
      for (const name of holes) {
        if (isOffBoard(name)) continue;
        const hole = findHole(name);
        if (!hole) {
          problems.push(`${what} uses ${name}, which is not on the board`);
          continue;
        }
        if (taken.has(name)) problems.push(`${what} uses ${name}, already taken by the ${taken.get(name)}`);
        else taken.set(name, describe(part));
        if (nets.has(hole.net)) problems.push(`${what} has two pins in the same connected row (${name})`);
        nets.add(hole.net);
        pins.push(hole);
        if (offBoard.length) {
          const exit = `${hole.y > LOWER_HALF ? 'bottom' : 'top'} edge at column ${Math.round(hole.x / PITCH)}`;
          if (exits.has(exit)) problems.push(`${what} to ${offBoard[0]} leaves over the ${exit}, where the wire to ${exits.get(exit)} already does; use another column`);
          else exits.set(exit, offBoard[0]!);
        }
      }
      const why = pins.length === pinCount(part) && misfit(part, pins);
      if (why) problems.push(`${what} ${why} (${holes.join(', ')})`);
    }
  });
  return problems;
}

/**
 * Compare what the board really joins with the circuit you meant. Each net lists the pins and off-board labels that should be
 * connected, like ["R1.2", "D1.A"] or ["R1.1", "@Uno D9"], with pins named as in `PINS`. Run `checkGuide` first.
 */
export function checkWiring(guide: Guide, nets: string[][]): string[] {
  const parent = new Map<string, string>();
  const root = (node: string): string => {
    const up = parent.get(node) ?? node;
    return up === node ? node : root(up);
  };
  const nodes = new Set<string>();
  for (const { part, holes, id } of guide.steps.flatMap((s) => s.add ?? [])) {
    const spots = holes.map((name) => (isOffBoard(name) ? name : (findHole(name)?.net ?? name)));
    for (const name of holes) if (isOffBoard(name)) nodes.add(name);
    spots.forEach((spot, i) => {
      const pin = part.kind === 'wire' ? spots[0]! : `${id}.${PINS[part.kind][i]}`;
      if (part.kind !== 'wire') nodes.add(pin);
      parent.set(root(pin), root(spot));
    });
  }
  const problems: string[] = [];
  const claimed = new Map<string, string[]>();
  const listed = new Set(nets.flat());
  for (const net of nets) {
    const missing = net.filter((node) => !nodes.has(node));
    for (const node of missing) problems.push(`${node} is in the circuit but not in the guide`);
    const present = net.filter((node) => nodes.has(node));
    const [first, ...rest] = present;
    if (!first) continue;
    for (const node of rest) if (root(node) !== root(first)) problems.push(`${node} should connect to ${first} but does not`);
    for (const r of new Set(present.map(root))) {
      const other = claimed.get(r);
      if (other && other !== net) problems.push(`The nets [${other.join(', ')}] and [${net.join(', ')}] should be separate but are joined`);
      else claimed.set(r, net);
    }
  }
  for (const node of nodes) {
    if (listed.has(node)) continue;
    const joined = [...nodes].filter((other) => other !== node && root(other) === root(node));
    if (joined.length) problems.push(`${node} connects to ${joined.join(', ')} but is not in the circuit`);
  }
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
  const labels = guide.steps.flatMap((s) => s.add ?? []).flatMap((p) => p.holes).filter(isOffBoard);
  const margin = labels.length ? Math.max(...labels.map((l) => l.length)) * 0.85 + 2 : 0;
  const place = ({ part, holes }: Placement) => {
    const label = holes.find(isOffBoard);
    const onBoard = holes.filter((name) => !isOffBoard(name));
    const pins = onBoard.map((name) => {
      const hole = findHole(name);
      if (!hole) throw new RangeError(`No hole ${name} on the board`);
      return hole;
    });
    if (label && part.kind === 'wire' && pins[0]) {
      const [hole] = pins;
      const down = hole.y > LOWER_HALF;
      const y = down ? 18 * PITCH + 1 : -PITCH - 1;
      const text = `<text transform="translate(${n(hole.x + 0.5)} ${n(y + (down ? 1 : -1))}) rotate(-90)" font-family="Helvetica, Arial, sans-serif" font-size="1.5" text-anchor="${down ? 'end' : 'start'}" fill="${theme.text}">${escape(label.slice(1))}</text>`;
      return { drawn: drawPart(part, [hole, { x: hole.x, y }], theme) + text, pins };
    }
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
  return svg(-0.2, -PITCH - 0.2 - margin, (COLUMNS + 1) * PITCH + 0.4, 19 * PITCH + 0.4 + 2 * margin, scale, `${guide.title}, step ${index + 1}: ${step.text}`,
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
