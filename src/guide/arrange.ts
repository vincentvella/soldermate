import { isSoldered, type Surface } from '../boards/index.js';
import { deviceDefinition, findPad, type Device } from '../devices/index.js';
import { n, PITCH, type Point } from '../geometry.js';
import { definition } from '../parts/index.js';
import { placements, wiring, type Guide } from './model.js';

/** Room for wires to fan out between the board and the devices. */
const CHANNEL = 15;
export type Spot = { device: Device; x: number; down: boolean; /** From the board's edge to the device. */ gap: number };
export type Arrangement = { spots: Map<string, Spot>; left: number; right: number; /** How far parts drawn standing reach past the board's top edge. */ rise: number };

/** On a breadboard parts are drawn standing up from their legs, so a tall one near the top edge reaches past it. */
function riseOf(board: Surface, guide: Guide): number {
  if (isSoldered(guide.board)) return 0; // drawn from above
  return Math.max(0, ...placements(guide).flatMap(({ part, holes }) => {
    const ys = holes.flatMap((name) => board.find(name)?.y ?? []);
    if (part.kind === 'wire' || !ys.length) return [];
    const { pins, view } = definition(part).loose(part);
    return [board.top - (Math.min(...ys) + view.y - Math.min(...pins.map((p) => p.y)))];
  }));
}

/** Puts each device beside the long edge most of its wires are nearest, in an order that keeps those wires short. */
export function arrange(board: Surface, guide: Guide): Arrangement {
  const devices = guide.devices ?? [];
  const rise = riseOf(board, guide);
  const middle = (board.top + board.bottom) / 2;
  const group = new Map(devices.map((d) => [d.id, d.id]));
  const reach = new Map(devices.map((d) => [d.id, [] as Point[]]));
  for (const { ends } of wiring(placements(guide))) {
    const ids = ends.flatMap((e) => findPad(devices, e)?.device.id ?? []);
    const hole = ends.map((e) => board.find(e)).find(Boolean);
    if (hole) for (const id of ids) reach.get(id)!.push(hole);
    // Devices wired to each other share a side.
    if (ids.length === 2) {
      const [from, to] = [group.get(ids[0]!)!, group.get(ids[1]!)!];
      for (const [id, g] of group) if (g === from) group.set(id, to);
    }
  }
  const members = (id: string) => devices.filter((d) => group.get(d.id) === group.get(id)).flatMap((d) => reach.get(d.id)!);
  const mean = (points: Point[]) => (points.length ? points.reduce((sum, p) => sum + p.x, 0) / points.length : board.width / 2);
  const spots = new Map<string, Spot>();
  let [left, right] = [0, board.width];
  for (const down of [true, false]) {
    const row = devices
      .filter((d) => members(d.id).reduce((sum, p) => sum + Math.sign(p.y - middle), 0) >= 0 === down)
      .map((device) => ({ device, width: deviceDefinition(device).size[0], at: mean(reach.get(device.id)!.length ? reach.get(device.id)! : members(device.id)) }))
      .sort((a, b) => a.at - b.at);
    if (!row.length) continue;
    let end = -Infinity;
    const xs = row.map(({ width, at }) => {
      const x = Math.max(at - width / 2, end + 5);
      end = x + width;
      return x;
    });
    const shift = row.reduce((sum, r, i) => sum + r.at - (xs[i]! + r.width / 2), 0) / row.length;
    row.forEach(({ device, width }, i) => {
      const x = xs[i]! + shift;
      spots.set(device.id, { device, x, down, gap: CHANNEL + (down ? 0 : rise) });
      left = Math.min(left, x);
      right = Math.max(right, x + width);
    });
  }
  return { spots, left, right, rise };
}

/** Where a point on a device lands beside the board. Above it the device is turned half round, not mirrored: its pin order is real. */
export const beside = (board: Surface, spot: Spot, p: Point): Point =>
  spot.down ? { x: spot.x + p.x, y: board.bottom + spot.gap + p.y } : { x: spot.x + deviceDefinition(spot.device).size[0] - p.x, y: board.top - spot.gap - p.y };

/** How far the drawing reaches past the board's edge on this device's side. */
export const depth = (spot: Spot) => spot.gap + deviceDefinition(spot.device).size[1] + 4;

/** Whether a wire to this label leaves over the bottom edge: towards its device, or by the nearest way. */
export const leavesDown = (guide: Guide, board: Surface, { spots }: Arrangement, hole: Point, label: string) =>
  spots.get(findPad(guide.devices ?? [], label)?.device.id ?? '')?.down ?? hole.y > (board.top + board.bottom) / 2;

/** The path of a wire from a hole, or another pad, to a device's pad. Null when either end isn't a pad or a hole. */
export function wirePath(board: Surface, devices: Device[], { spots }: Arrangement, ends: string[]): string | null {
  const [a, b] = ends.flatMap((end) => {
    const found = findPad(devices, end);
    const pad = found && deviceDefinition(found.device).pads.find((p) => p.name === found.pad);
    const spot = found && spots.get(found.device.id);
    return pad && spot ? [{ ...beside(board, spot, pad), down: spot.down }] : [];
  });
  if (!a) return null;
  const out = a.down ? 1 : -1;
  if (b) return `M${n(a.x)} ${n(a.y)}C${n(a.x)} ${n(a.y - out * 11)} ${n(b.x)} ${n(b.y - out * 11)} ${n(b.x)} ${n(b.y)}`;
  const hole = ends.map((e) => board.find(e)).find(Boolean);
  if (!hole) return null;
  const exit = a.down ? board.bottom : board.top;
  return `M${n(hole.x)} ${n(hole.y)}V${n(exit)}C${n(hole.x)} ${n(exit + out * PITCH * 3)} ${n(a.x)} ${n(a.y - out * PITCH * 3)} ${n(a.x)} ${n(a.y)}`;
}
