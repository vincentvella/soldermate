import { holesAlong, isSoldered, surface } from '../boards/index.js';
import { deviceDefinition, findPad, padNames } from '../devices/index.js';
import { overlap, type Box, type Point } from '../geometry.js';
import { definition, describe, pinNames } from '../parts/index.js';
import { arrange, leavesDown } from './arrange.js';
import { isOffBoard, isUnder, placements, type Guide } from './model.js';

/** Mistakes that would stop the build from going together, as sentences; empty when there are none. Not a circuit check. */
export function checkGuide(guide: Guide): string[] {
  const board = surface(guide.board);
  const soldered = isSoldered(guide.board);
  const devices = guide.devices ?? [];
  const arrangement = arrange(board, guide);
  const problems: string[] = [];
  const reached = new Set(placements(guide).flatMap((p) => p.holes).map((name) => findPad(devices, name)?.device.id));
  devices.forEach(({ id }, i) => {
    if (devices.findIndex((d) => d.id === id) !== i) problems.push(`Two devices are called ${id}`);
    if (!reached.has(id)) problems.push(`${id} is listed as a device but nothing is wired to it`);
  });
  const taken = new Map<string, string>();
  const sockets = new Set<string>(); // holes whose leg can still take a wire on top
  const exits = new Map<string, string>();
  const bodies: { what: string; boxes: Box[]; raised: boolean; pins: Point[] }[] = [];
  guide.steps.forEach((step, i) => {
    const add = step.add ?? [];
    if (add.some((p) => isUnder(p.part)) && !add.every((p) => isUnder(p.part))) problems.push(`Step ${i + 1} works on both sides of the board; split it into a parts-side step and an underside step`);
    for (const { part, holes, id } of add) {
      const under = isUnder(part);
      const what = `Step ${i + 1}: ${id ? `${id}, ` : ''}${describe(part)}`;
      const count = pinNames(part).length;
      if (under && !soldered) problems.push(`${what} goes beneath the board, which only a perfboard or protoboard allows`);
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
      const onSocket = new Set<Point>();
      for (const name of holes) {
        if (isOffBoard(name)) continue;
        const hole = board.find(name);
        if (!hole) {
          problems.push(`${what} uses ${name}, which is not on the board`);
          continue;
        }
        pins.push(hole);
        if (under) continue; // soldered to pads, which may already hold a leg
        if (part.kind === 'wire' && sockets.delete(name)) onSocket.add(hole);
        else if (taken.has(name)) problems.push(`${what} uses ${name}, already taken by the ${taken.get(name)}`);
        else {
          taken.set(name, describe(part));
          if (definition(part).takesWires) sockets.add(name);
        }
        if (nets.has(hole.net)) problems.push(`${what} has two pins in the same connected row (${name})`);
        nets.add(hole.net);
        if (offBoard.length) {
          const exit = `${leavesDown(guide, board, arrangement, hole, offBoard[0]!) ? 'bottom' : 'top'} edge at column ${name.match(/\d+$/)![0]}`;
          if (exits.has(exit)) problems.push(`${what} to ${offBoard[0]} leaves over the ${exit}, where the wire to ${exits.get(exit)} already does; use another column`);
          else exits.set(exit, offBoard[0]!);
        }
      }
      if (pins.length !== holes.length - offBoard.length) continue;
      if (part.kind === 'trace' && holes.length > 1 && !holesAlong(board, holes)) problems.push(`${what} must run straight along a row or column between corners (${holes.join(', ')})`);
      if (under) continue;
      const why = pins.length === count && definition(part).misfit(part, pins, !soldered);
      if (why) problems.push(`${what} ${why} (${holes.join(', ')})`);
      const { boxes, raised } = why || pins.length !== count ? { boxes: [], raised: true } : definition(part).footprint(part, pins);
      const inBoard = pins.filter((p) => !onSocket.has(p));
      for (const other of bodies) {
        const hit = boxes.some((a) => other.boxes.some((b) => overlap(a, b) > 0.3));
        const covers = (body: { boxes: Box[]; raised: boolean }, p: Point) => !body.raised && body.boxes.some((b) => overlap(b, { ...p, w: 0, h: 0 }) > 0.5);
        if (hit) problems.push(`${what} bumps into ${other.what}`);
        else if (inBoard.some((p) => covers(other, p)) || other.pins.some((p) => covers({ boxes, raised }, p))) problems.push(`${what} and ${other.what}: one sits on top of a hole the other uses`);
      }
      bodies.push({ what: what.replace(/^Step \d+: /, ''), boxes, raised, pins: inBoard });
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
  for (const device of guide.devices ?? []) {
    for (const [first, ...rest] of deviceDefinition(device).joined ?? []) for (const pad of rest) parent.set(root(`@${device.id} ${pad}`), root(`@${device.id} ${first}`));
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
