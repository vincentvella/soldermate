export type ModulePin = { name: string; /** In holes from the first pin, seen from above. */ x: number; y: number };
type Module = { pins: ModulePin[]; /** Millimetres. */ size: [width: number, height: number]; fill: string; /** Drawn around the middle, before the pin names. */ art: string };

const column = (names: string[], x: number): ModulePin[] => names.map((name, y) => ({ name, x, y }));

export const MODULES = {
  // Pin positions from Seeed's own KiCad footprint. USB at the top.
  'XIAO ESP32C6': {
    pins: [...column(['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6'], 0), ...column(['5V', 'GND', '3V3', 'D10', 'D9', 'D8', 'D7'], 6)],
    size: [17.8, 21],
    fill: '#23262b',
    art: '<rect x="-4.5" y="-11.8" width="9" height="7.3" rx="1.2" fill="#c3c7cc"/><rect x="-4.2" y="-2.5" width="8.4" height="9.5" rx="0.5" fill="#a9adb3"/>',
  },
  // From KiCad's Alps EC11E footprint: the switch pins are really 14.5mm away, not 15.24, so they lean in slightly, and the
  // two mounting lugs (drawn at the sides) line up with no holes.
  'EC11 encoder': {
    pins: [{ name: 'A', x: 0, y: 0 }, { name: 'C', x: 0, y: 1 }, { name: 'B', x: 0, y: 2 }, { name: 'SW1', x: 6, y: 2 }, { name: 'SW2', x: 6, y: 0 }],
    size: [16.5, 11.8],
    fill: '#5a6069',
    art: '<rect x="-1.4" y="-6.8" width="2.8" height="13.6" fill="#b9bcc0"/><rect x="-4.2" y="-5.9" width="8.4" height="11.8" fill="#8b9097"/><circle r="3.5" fill="#d0d3d7"/><circle r="3" fill="#e6e8ea"/><rect x="-3" y="1.4" width="6" height="0.4" fill="#8b9097"/>',
  },
} satisfies Record<string, Module>;
export type ModuleName = keyof typeof MODULES;

/** How a module is turned (in quarter turns clockwise) to put its pins at these points, or null when they don't match its spacing. */
export function fitModule(offsets: readonly ModulePin[], pins: { x: number; y: number }[]): { turn: number; mirrored: boolean } | null {
  const pitch = 2.54;
  if (offsets.length !== pins.length) return null;
  for (const mirrored of [false, true]) {
    for (let turn = 0; turn < 4; turn++) {
      const placed = offsets.map((o) => {
        let [x, y] = [mirrored ? -o.x : o.x, o.y];
        for (let i = 0; i < turn; i++) [x, y] = [-y, x];
        return { x: x * pitch, y: y * pitch };
      });
      const [dx, dy] = [pins[0]!.x - placed[0]!.x, pins[0]!.y - placed[0]!.y];
      if (placed.every((p, i) => Math.abs(p.x + dx - pins[i]!.x) < 0.01 && Math.abs(p.y + dy - pins[i]!.y) < 0.01)) return { turn, mirrored };
    }
  }
  return null;
}
