import { G, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

const Tape = ({ chip, width = 56, at = 28 }: { chip: string; width?: number; /** Where the first LED is. */ at?: number }) => (
  <>
    <Rect y={0} width={width} height={14} rx={0.6} fill="#f1ede3" {...rim} />
    {[at, at + 10, at + 20].map((x) => (
      <G key={x}>
        <Rect x={x - 2.5} y={4.5} width={5} height={5} rx={0.4} fill="#d9d4c6" {...rim} />
        <Rect x={x - 1.6} y={5.4} width={3.2} height={3.2} rx={1.6} fill={chip} />
      </G>
    ))}
  </>
);

export const ledStrip: DeviceDefinition = {
  pads: [{ name: '+', x: 4, y: 2.2 }, { name: '-', x: 11, y: 2.2 }],
  size: [56, 14],
  names: 5.6,
  ink: '#3a3d42',
  about: 'A single-colour strip (usually 12V), dimmed by switching its - side.',
  Art: () => <Tape chip="#f0c02e" />,
};

/** A strip set LED by LED, with the pads of both its ends. */
function addressable(start: string[], about: string): DeviceDefinition {
  const last = 4 + (start.length - 1) * 7;
  const width = last + 51;
  return {
    pads: [...row(start, 4, 7, 2.2), ...row(['END V+', 'END GND'], width - 12, 8, 2.2)],
    joined: [['V+', 'END V+'], ['GND', 'END GND']],
    size: [width, 14],
    names: 5.6,
    ink: '#3a3d42',
    about: `${about} Data goes into the DI end, where the arrows point away from. END V+ and END GND are the same power lines at the far end: feed them too when a strip is long, so it stays bright and even; otherwise leave them. No data wire goes to the far end.`,
    Art: () => <Tape chip="#7fb0ff" width={width} at={last + 9} />,
  };
}

export const addressableStrip = addressable(['V+', 'DI', 'GND'], 'A strip whose LEDs are set one by one (WS2812, SK6812).');
export const backupStrip = addressable(['V+', 'DI', 'BI', 'GND'], 'The same for strips with a backup data line (WS2805, WS2813, WS2815). BI at the start usually goes to ground; tell the reader to check the seller\'s diagram.');
