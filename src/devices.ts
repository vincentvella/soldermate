import { cable, label, n, PITCH, type Point, type Theme, type WireColor } from './draw.js';
import type { Surface } from './board.js';

/** Something wired to the board but not on it. A wire reaches it with "@", its id and a pad: "@Ring DI". Not drawn to scale. */
export type Device =
  | { id: string; kind: DeviceKind }
  /** Anything else, as a plain box with these pads. */
  | { id: string; kind: 'other'; name: string; pads: string[] };

type Look = { pads: ({ name: string } & Point)[]; size: [width: number, height: number]; /** Where pad names go, below the pads. */ names: number; ink?: string; art: string };

const ring = (): string => {
  let lights = '';
  for (let i = 0; i < 24; i++) {
    const turn = (i * Math.PI) / 12;
    const [x, y] = [22 + 19 * Math.sin(turn), 22 - 19 * Math.cos(turn)];
    if (y > 8) lights += `<rect x="${n(x - 1.3)}" y="${n(y - 1.3)}" width="2.6" height="2.6" rx="0.4" fill="#f4f1e8"/>`;
  }
  return `<circle cx="22" cy="22" r="19" fill="none" stroke="#8f8880" stroke-width="6.4"/><circle cx="22" cy="22" r="19" fill="none" stroke="#23262b" stroke-width="6"/>${lights}`;
};
const edge = 'stroke="#8f8880" stroke-width="0.2"';

// Drawn with the pads along the top; turned over when the device sits above the board.
export const DEVICES = {
  // Pads sit in different places on different rings, so go by their printed names.
  'led-ring': {
    pads: [{ name: '5V', x: 13, y: 5.4 }, { name: 'GND', x: 19, y: 3.2 }, { name: 'DI', x: 25, y: 3.2 }, { name: 'DO', x: 31, y: 5.4 }],
    size: [44, 44], names: 10.5, art: ring(),
  },
  servo: {
    pads: [{ name: 'GND', x: 6, y: 2 }, { name: 'V+', x: 13, y: 2 }, { name: 'signal', x: 20, y: 2 }],
    size: [26, 32], names: 5.2, ink: '#ffffff',
    art:
      `<rect x="2" y="0" width="22" height="7.5" rx="0.8" fill="#26282b" ${edge}/>` +
      [['#7a4320', 11.5], ['#c8322b', 13], ['#e87a1d', 14.5]].map(([c, x]) => `<path d="M${x} 7.5V13" stroke="${c}" stroke-width="1.3"/>`).join('') +
      `<rect x="0.5" y="16" width="25" height="3" fill="#2f63bd" ${edge}/><rect x="4" y="12.5" width="18" height="19" rx="1" fill="#2f63bd" ${edge}/><circle cx="13" cy="22" r="4.5" fill="#274f96"/><rect x="11.4" y="19" width="3.2" height="12" rx="1.6" fill="#f4f1e8" ${edge}/><circle cx="13" cy="22" r="1" fill="#8f8880"/>`,
  },
  'toggle-switch': {
    pads: [{ name: '1', x: 4, y: 1.5 }, { name: '2', x: 10, y: 1.5 }],
    size: [14, 24], names: 7, ink: '#ffffff',
    art: `<path d="M4 1.5V6M10 1.5V6" stroke="#b9bcc0" stroke-width="1.8"/><rect x="0.5" y="4" width="13" height="9" rx="0.6" fill="#2b5c9e" ${edge}/><rect x="4" y="13" width="6" height="5" fill="#c3c7cc" ${edge}/><path d="M7 18L9 23" stroke="#d8dade" stroke-width="2.4" stroke-linecap="round"/>`,
  },
  'panel-button': {
    pads: [{ name: '1', x: 4, y: 1.5 }, { name: '2', x: 10, y: 1.5 }],
    size: [14, 20], names: 7, ink: '#ffffff',
    art: `<path d="M4 1.5V6M10 1.5V6" stroke="#b9bcc0" stroke-width="1.8"/><rect x="2" y="4" width="10" height="8" rx="0.6" fill="#26282b" ${edge}/><rect x="0.5" y="12" width="13" height="2.6" rx="0.6" fill="#3a3d42" ${edge}/><rect x="3.5" y="14.6" width="7" height="4.6" rx="1.4" fill="#1b1c1e" ${edge}/>`,
  },
  'battery-holder': {
    pads: [{ name: '+', x: 14, y: 1.5 }, { name: '-', x: 24, y: 1.5 }],
    size: [38, 27], names: 7.6, ink: '#ffffff',
    art:
      `<path d="M14 1.5V5" stroke="#c8322b" stroke-width="1.3"/><path d="M24 1.5V5" stroke="#3a3d42" stroke-width="1.3"/><rect x="0.5" y="5" width="37" height="21.8" rx="1" fill="#26282b" ${edge}/>` +
      [10, 15.4, 20.8].map((y) => `<rect x="3" y="${y}" width="31" height="5" rx="0.8" fill="#d8a13a"/><rect x="3" y="${y}" width="21" height="5" rx="0.8" fill="#4a4d52"/><rect x="34" y="${y + 1.5}" width="1.4" height="2" fill="#c3c7cc"/>`).join(''),
  },
} satisfies Record<string, Look>;
export type DeviceKind = keyof typeof DEVICES;

const look = (device: Device): Look => {
  if (device.kind !== 'other') return DEVICES[device.kind];
  const width = Math.max(device.pads.length * 7 + 4, 18);
  const first = (width - (device.pads.length - 1) * 7) / 2;
  return {
    pads: device.pads.map((name, i) => ({ name, x: first + i * 7, y: 2 })),
    size: [width, 14], names: 5.4, ink: '#ffffff',
    art: `<rect width="${width}" height="14" rx="1" fill="#3a3d42" ${edge}/>`,
  };
};
export const padNames = (device: Device) => look(device).pads.map((p) => p.name);

/** The device and pad an off-board label names; `pad` is null when the device has no such pad. */
export function findPad(devices: Device[], name: string): { device: Device; pad: string | null } | null {
  // The longest id wins, so "Ring B" is not taken for a pad of "Ring".
  const device = devices.filter((d) => name.startsWith(`@${d.id} `)).sort((a, b) => b.id.length - a.id.length)[0];
  if (!device) return null;
  const pad = name.slice(device.id.length + 2);
  return { device, pad: padNames(device).includes(pad) ? pad : null };
}

/** Room for wires to fan out between the board and the devices. */
const CHANNEL = 15;
export type Wiring = { color: WireColor; ends: string[] };
type Spot = { device: Device; x: number; down: boolean };
export type Arrangement = { spots: Map<string, Spot>; left: number; right: number };

/** Puts each device beside the long edge most of its wires are nearest, in an order that keeps those wires short. */
export function arrange(board: Surface, devices: Device[], wires: Wiring[]): Arrangement {
  const middle = (board.top + board.bottom) / 2;
  const group = new Map(devices.map((d) => [d.id, d.id]));
  const reach = new Map(devices.map((d) => [d.id, [] as Point[]]));
  for (const { ends } of wires) {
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
      .map((device) => ({ device, width: look(device).size[0], at: mean(reach.get(device.id)!.length ? reach.get(device.id)! : members(device.id)) }))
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
      spots.set(device.id, { device, x, down });
      left = Math.min(left, x);
      right = Math.max(right, x + width);
    });
  }
  return { spots, left, right };
}

const place = (board: Surface, spot: Spot, p: Point): Point => ({ x: spot.x + p.x, y: spot.down ? board.bottom + CHANNEL + p.y : board.top - CHANNEL - p.y });

/** How far the drawing reaches past the board's edge on this device's side. */
export const depth = (spot: Spot) => CHANNEL + look(spot.device).size[1] + 4;

export function drawDevice(board: Surface, spot: Spot, theme: Theme): string {
  const { pads, size, names, ink, art } = look(spot.device);
  const origin = place(board, spot, { x: 0, y: 0 });
  const name = place(board, spot, { x: size[0] / 2, y: size[1] + 2.2 });
  const title = spot.device.kind === 'other' ? spot.device.name : spot.device.id;
  return (
    `<g transform="translate(${n(origin.x)} ${n(origin.y)})${spot.down ? '' : ' scale(1 -1)'}">${art}</g>` +
    pads.map((pad) => {
      const at = place(board, spot, pad);
      const text = place(board, spot, { x: pad.x, y: names });
      return `<circle cx="${n(at.x)}" cy="${n(at.y)}" r="1.1" fill="#d8c590"/>${label(pad.name, text.x, text.y, 2, 5.6, ink ?? theme.text)}`;
    }).join('') +
    label(title, name.x, name.y, 2.4, size[0] + 4, theme.text)
  );
}

/** A wire from a hole, or another pad, to a device's pad. Null when either end isn't a pad or a hole. */
export function drawWiring(board: Surface, devices: Device[], { spots }: Arrangement, { color, ends }: Wiring, theme: Theme): string | null {
  const pads = ends.flatMap((e) => {
    const found = findPad(devices, e);
    const pad = found && look(found.device).pads.find((p) => p.name === found.pad);
    const spot = found && spots.get(found.device.id);
    return pad && spot ? [{ ...place(board, spot, pad), down: spot.down }] : [];
  });
  const [a, b] = pads;
  if (!a) return null;
  const out = a.down ? 1 : -1;
  if (b) return cable(`M${n(a.x)} ${n(a.y)}C${n(a.x)} ${n(a.y - out * 11)} ${n(b.x)} ${n(b.y - out * 11)} ${n(b.x)} ${n(b.y)}`, color, theme);
  const hole = ends.map((e) => board.find(e)).find(Boolean);
  if (!hole) return null;
  const exit = a.down ? board.bottom : board.top;
  return cable(`M${n(hole.x)} ${n(hole.y)}V${n(exit)}C${n(hole.x)} ${n(exit + out * PITCH * 3)} ${n(a.x)} ${n(a.y - out * PITCH * 3)} ${n(a.x)} ${n(a.y)}`, color, theme);
}
