import { G, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

const Tape = ({ chip }: { chip: string }) => (
  <>
    <Rect y={0} width={56} height={14} rx={0.6} fill="#f1ede3" {...rim} />
    {[28, 38, 48].map((x) => (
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

export const addressableStrip: DeviceDefinition = {
  pads: [{ name: 'V+', x: 4, y: 2.2 }, { name: 'DI', x: 11, y: 2.2 }, { name: 'GND', x: 18, y: 2.2 }],
  size: [56, 14],
  names: 5.6,
  ink: '#3a3d42',
  about: 'A strip whose LEDs are set one by one (WS2812, WS2805). Feed the DI end, where the arrows point away from.',
  Art: () => <Tape chip="#7fb0ff" />,
};
