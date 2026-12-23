import { holesAlong, ROWS, surface, type Board, type Surface } from './board.js';
import { arrange, depth, drawDevice, drawWiring, findPad, padNames, type Arrangement, type Device, type Wiring } from './devices.js';
import { describe, drawPart, escape, footprint, n, pinNames, PITCH, svg, themes, type Box, type DrawOptions, type Part, type Point } from './draw.js';
import { fitModule, MODULES } from './modules.js';

/** Give holes in the part's pin order. One end of a wire can instead be off the board: "@" and a
 * label, like "@Uno D9". When the label is a device's id and pad, the wire runs to a drawing of it, and may join two devices. */
export type Placement = { part: Part; holes: string[]; /** Names the part for `checkWiring`, like "R1". */ id?: string };
/** On a perfboard a step works on one side: parts and wires on top, or traces and `under` wires beneath. */
export type Step = { text: string; add?: Placement[] };
/** The work on one board. A project with two boards is two guides. */
export type Guide = { title: string; /** A half-size breadboard when left out. */ board?: Board; /** What the board is wired to. */ devices?: Device[]; steps: Step[] };

const isOffBoard = (name: string) => /^@\S/.test(name);
const isUnder = (part: Part) => part.kind === 'trace' || (part.kind === 'wire' && part.under === true);
const wiring = (placed: Placement[]): Wiring[] => placed.flatMap(({ part, holes }) => (part.kind === 'wire' && holes.some(isOffBoard) ? [{ color: part.color, ends: holes }] : []));
const layout = (guide: Guide, board: Surface) => arrange(board, guide.devices ?? [], wiring(placements(guide)));
/** Whether a wire to this label leaves over the bottom edge: towards its device, or by the nearest way. */
const leavesDown = (guide: Guide, board: Surface, { spots }: Arrangement, hole: Point, label: string) =>
  spots.get(findPad(guide.devices ?? [], label)?.device.id ?? '')?.down ?? hole.y > (board.top + board.bottom) / 2;
const placements = (guide: Guide) => guide.steps.flatMap((s) => s.add ?? []);

/** Why the part can't physically sit in these holes, or null. */
function misfit(part: Part, pins: Point[], onBreadboard: boolean): string | null {
  const [a, b, c, d] = pins as [Point, Point, Point?, Point?];
  const apart = Math.hypot(b.x - a.x, b.y - a.y) / PITCH;
  switch (part.kind) {
    case 'wire':
    case 'trace':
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
      const shape = a.x === b.x && c!.x === d!.x && a.y === c!.y && b.y === d!.y && Math.abs(b.y - a.y - 3 * PITCH) < 0.01 && Math.abs(c!.x - a.x - 2 * PITCH) < 0.01;
      if (onBreadboard) return shape && a.y === ROWS.f! * PITCH ? null : 'must cross the gap: f and e of one column, then f and e two columns to the right';
      return shape ? null : 'needs a hole, the hole 3 rows below it, then the same two holes 2 columns to the right';
    }
    case 'module': {
      const fit = fitModule(MODULES[part.name].pins, pins);
      if (!fit) return `needs its pins spaced as on the real part: ${MODULES[part.name].pins.map((p) => `${p.name} at (${p.x}, ${p.y})`).join(', ')}, counting holes right and down`;
      return fit.mirrored ? 'is mirrored; seen from above its pins run the other way round' : null;
    }
  }
}

const overlap = (a: Box, b: Box) => Math.min(a.x + a.w - b.x, b.x + b.w - a.x, a.y + a.h - b.y, b.y + b.h - a.y);

/** Mistakes that would stop the build from going together, as sentences; empty when there are none. Not a circuit check. */
export function checkGuide(guide: Guide): string[] {
  const board = surface(guide.board);
  const perf = guide.board?.kind === 'perfboard';
  const devices = guide.devices ?? [];
  const arrangement = layout(guide, board);
  const problems: string[] = [];
  const reached = new Set(placements(guide).flatMap((p) => p.holes).map((name) => findPad(devices, name)?.device.id));
  devices.forEach(({ id }, i) => {
    if (devices.findIndex((d) => d.id === id) !== i) problems.push(`Two devices are called ${id}`);
    if (!reached.has(id)) problems.push(`${id} is listed as a device but nothing is wired to it`);
  });
  const taken = new Map<string, string>();
  const exits = new Map<string, string>();
  const bodies: { what: string; boxes: Box[]; raised: boolean; pins: Point[] }[] = [];
  guide.steps.forEach((step, i) => {
    const add = step.add ?? [];
    if (add.some((p) => isUnder(p.part)) && !add.every((p) => isUnder(p.part))) problems.push(`Step ${i + 1} works on both sides of the board; split it into a parts-side step and an underside step`);
    for (const { part, holes, id } of add) {
      const under = isUnder(part);
      const what = `Step ${i + 1}: ${id ? `${id}, ` : ''}${describe(part)}`;
      const count = pinNames(part).length;
      if (under && !perf) problems.push(`${what} goes beneath the board, which only a perfboard allows`);
      if (part.kind === 'trace' ? holes.length < 2 : holes.length !== count) problems.push(`${what} needs ${count || 'at least 2'} holes, got ${holes.length}`);
      const offBoard = holes.filter(isOffBoard);
      const pads = offBoard.map((name) => findPad(devices, name));
      pads.forEach((found) => {
        if (found && !found.pad) problems.push(`${what}: ${found.device.id} has no such pad as ${offBoard[pads.indexOf(found)]}; it has ${padNames(found.device).join(', ')}`);
      });
      const loose = offBoard.length > 1 && !pads.every(Boolean);
      if (offBoard.length && (part.kind !== 'wire' || under || loose)) problems.push(`${what} must be on the board; only one end of a wire on the parts side can be off it, unless both are pads of listed devices`);
      const nets = new Set<string>();
      const pins: Point[] = [];
      for (const name of holes) {
        if (isOffBoard(name)) continue;
        const hole = board.find(name);
        if (!hole) {
          problems.push(`${what} uses ${name}, which is not on the board`);
          continue;
        }
        pins.push(hole);
        if (under) continue; // soldered to pads, which may already hold a leg
        if (taken.has(name)) problems.push(`${what} uses ${name}, already taken by the ${taken.get(name)}`);
        else taken.set(name, describe(part));
        if (nets.has(hole.net)) problems.push(`${what} has two pins in the same connected row (${name})`);
        nets.add(hole.net);
        if (offBoard.length) {
          const exit = `${leavesDown(guide, board, arrangement, hole, offBoard[0]!) ? 'bottom' : 'top'} edge at column ${Math.round(hole.x / PITCH)}`;
          if (exits.has(exit)) problems.push(`${what} to ${offBoard[0]} leaves over the ${exit}, where the wire to ${exits.get(exit)} already does; use another column`);
          else exits.set(exit, offBoard[0]!);
        }
      }
      if (pins.length !== holes.length - offBoard.length) continue;
      if (part.kind === 'trace' && holes.length > 1 && !holesAlong(board, holes)) problems.push(`${what} must run straight along a row or column between corners (${holes.join(', ')})`);
      if (under) continue;
      const why = pins.length === count && misfit(part, pins, !perf);
      if (why) problems.push(`${what} ${why} (${holes.join(', ')})`);
      const { boxes, raised } = why || pins.length !== count ? { boxes: [], raised: true } : footprint(part, pins);
      for (const other of bodies) {
        const hit = boxes.some((a) => other.boxes.some((b) => overlap(a, b) > 0.3));
        const covers = (body: { boxes: Box[]; raised: boolean }, p: Point) => !body.raised && body.boxes.some((b) => overlap(b, { ...p, w: 0, h: 0 }) > 0.5);
        if (hit) problems.push(`${what} bumps into ${other.what}`);
        else if (pins.some((p) => covers(other, p)) || other.pins.some((p) => covers({ boxes, raised }, p))) problems.push(`${what} and ${other.what}: one sits on top of a hole the other uses`);
      }
      bodies.push({ what: what.replace(/^Step \d+: /, ''), boxes, raised, pins });
    }
  });
  return problems;
}

/**
 * Compare what is really joined with the circuit you meant. Each net lists the pins and off-board labels that should be
 * connected, like ["R1.2", "D1.A"] or ["R1.1", "@Uno D9"], with pins named as in `pinNames`. Run `checkGuide` first.
 */
export function checkWiring(guide: Guide, nets: string[][]): string[] {
  const board = surface(guide.board);
  const parent = new Map<string, string>();
  const root = (node: string): string => {
    const up = parent.get(node) ?? node;
    return up === node ? node : root(up);
  };
  const nodes = new Set<string>();
  for (const { part, holes, id } of placements(guide)) {
    const passed = part.kind === 'trace' ? (holesAlong(board, holes) ?? holes) : holes;
    const spots = passed.map((name) => (isOffBoard(name) ? name : (board.find(name)?.net ?? name)));
    for (const name of holes) if (isOffBoard(name)) nodes.add(name);
    const joins = part.kind === 'wire' || part.kind === 'trace';
    spots.forEach((spot, i) => {
      const pin = joins ? spots[0]! : `${id}.${pinNames(part)[i]}`;
      if (!joins) nodes.add(pin);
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

/**
 * The board as it looks after a step (counting from 0): this step's parts solid with their holes ringed, earlier ones faded.
 * An underside step is drawn turned over, left to right, with the parts on the far side showing through faintly.
 * Devices appear from the step that first wires them.
 */
export function stepSvg(guide: Guide, index: number, { theme = themes.auto, scale = 10 }: DrawOptions = {}): string {
  const step = guide.steps[index];
  if (!step) throw new RangeError(`${guide.title} has no step ${index}`);
  const board = surface(guide.board);
  const view = guide.board?.kind === 'perfboard' ? 'above' : 'front';
  const add = step.add ?? [];
  const flipped = add.length > 0 && add.every((p) => isUnder(p.part));
  const devices = guide.devices ?? [];
  const arrangement = layout(guide, board);
  const labels = placements(guide).flatMap((p) => p.holes).filter((name) => isOffBoard(name) && (flipped || !findPad(devices, name)?.pad));
  const margin = labels.length ? Math.max(...labels.map((l) => l.length)) * 0.85 + 2 : 0;
  const place = ({ part, holes }: Placement) => {
    const label = holes.find(isOffBoard);
    const pins = holes.filter((name) => !isOffBoard(name)).map((name) => {
      const hole = board.find(name);
      if (!hole) throw new RangeError(`No hole ${name} on the board`);
      return { x: flipped ? board.width - hole.x : hole.x, y: hole.y };
    });
    if (label && part.kind === 'wire') {
      const run = !flipped && drawWiring(board, devices, arrangement, { color: part.color, ends: holes }, theme);
      if (run) return { drawn: run, pins };
      if (!pins[0]) return { drawn: '', pins }; // runs between two devices, out of sight here
      const [hole] = pins;
      const down = leavesDown(guide, board, arrangement, board.find(holes.find((name) => !isOffBoard(name))!)!, label);
      const y = down ? board.bottom + 1 : board.top - 1;
      const text = `<text transform="translate(${n(hole.x + 0.5)} ${n(y + (down ? 1 : -1))}) rotate(-90)" font-family="Helvetica, Arial, sans-serif" font-size="1.5" text-anchor="${down ? 'end' : 'start'}" fill="${theme.text}">${escape(label.slice(1))}</text>`;
      return { drawn: drawPart(part, [hole, { x: hole.x, y }], theme) + text, pins };
    }
    const count = pinNames(part).length;
    if (part.kind === 'trace' ? pins.length < 2 : pins.length !== count) throw new RangeError(`${describe(part)} needs ${count || 'at least 2'} holes`);
    return { drawn: drawPart(part, pins, theme, view), pins };
  };
  const earlier = guide.steps.slice(0, index).flatMap((s) => s.add ?? []);
  const draw = (list: Placement[], opacity: number) => `<g${opacity < 1 ? ` opacity="${opacity}"` : ''}>${list.map((p) => place(p).drawn).join('')}</g>`;
  const faded = add.length ? 0.45 : 1; // a step that adds nothing shows the finished board
  const rings = add
    .flatMap((p) => place(p).pins)
    .map((p) => `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="1.05" fill="none" stroke="${theme.accent}" stroke-width="0.4"/>`)
    .join('');
  const onTop = earlier.filter((p) => !isUnder(p.part));
  const beneath = earlier.filter((p) => isUnder(p.part));
  const joints = () => onTop.flatMap((p) => place(p).pins).map((p) => `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="0.8" fill="#d3d7db" stroke="${theme.outline}" stroke-width="0.15"/>`).join('');
  const wiredBy = (list: Placement[]) => new Set(list.flatMap((p) => p.holes).flatMap((name) => findPad(devices, name)?.device.id ?? []));
  const [known, fresh] = [wiredBy(earlier), wiredBy(add)];
  const shown = flipped ? [] : [...arrangement.spots.values()].filter(({ device }) => known.has(device.id) || fresh.has(device.id));
  const around = shown.map((spot) => `<g${add.length && !fresh.has(spot.device.id) ? ' opacity="0.45"' : ''}>${drawDevice(board, spot, theme)}</g>`).join('');
  const room = (down: boolean) => Math.max(margin, ...shown.filter((spot) => spot.down === down).map(depth));
  const [left, right] = shown.length ? [arrangement.left, arrangement.right] : [0, board.width];
  const body = flipped ? draw(onTop, 0.3) + draw(beneath, 0.6) + draw(add, 1) + joints() : draw(onTop, faded) + draw(add, 1);
  return svg(left - 0.2, board.top - 0.2 - room(false), right - left + 0.4, board.bottom - board.top + 0.4 + room(false) + room(true), scale,
    `${guide.title}, step ${index + 1}${flipped ? ', underside' : ''}: ${step.text}`, board.draw(theme, flipped) + around + body + rings);
}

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
