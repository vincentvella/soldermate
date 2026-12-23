import { Circle, G, Path, Rect } from '#svg';
import { n, PITCH, quarterTurns, turnedBox, middle, type Box } from '../geometry.js';
import { edge } from '../theme.js';
import { inALine, looseStanding, oneOf, type DrawingProps, type PartDefinition } from './define.js';

/** A row of pins that wires go onto, seen from above. From the first pin to the last, wires enter from the right-hand side. */
export type Connector = { kind: 'connector'; style: ConnectorStyle; /** 1 to 20. */ pins: number };
export type ConnectorStyle = keyof typeof STYLES;

/** Sizes from KiCad's footprints. `past` is how far the body reaches beyond the end pins; `y` and `h` are across the row. */
const STYLES = {
  'pin-header': { name: 'pin header', past: 1.27, y: -1.27, h: 2.54, fill: '#26282b' },
  'screw-terminal': { name: 'screw terminal', past: 1.5, y: -3.1, h: 6.2, fill: '#3f8f5a' },
  /** Really 2.5mm apart: up to 6 pins still go into 2.54mm holes. */
  'jst-xh': { name: 'JST XH socket', past: 2.45, y: -2.35, h: 5.75, fill: '#eee9dc' },
};

const body = ({ style, pins }: Connector): Box => {
  const { past, y, h } = STYLES[style];
  const w = (pins - 1) * PITCH + past * 2;
  return { x: -w / 2, y, w, h };
};

function Contact({ style }: { style: ConnectorStyle }) {
  if (style === 'screw-terminal') {
    return (
      <>
        <Circle r={1} cy={-0.6} fill="#c3c7cc" stroke="#5d5853" strokeWidth={0.12} />
        <Path d="M-0.7 -0.6H0.7" stroke="#5d5853" strokeWidth={0.3} />
        <Rect x={-0.8} y={1.7} width={1.6} height={1.4} fill="#1f4d30" />
      </>
    );
  }
  return <Rect x={-0.35} y={-0.35} width={0.7} height={0.7} fill="#d8c590" />;
}

function Drawing({ part, pins, theme }: DrawingProps<Connector>) {
  const { x, y } = middle(pins);
  const { fill } = STYLES[part.style];
  const box = body(part);
  return (
    <G transform={`translate(${n(x)} ${n(y)}) rotate(${pins.length > 1 ? quarterTurns(pins) * 90 : 0})`}>
      <Rect x={n(box.x)} y={box.y} width={n(box.w)} height={box.h} rx={0.3} fill={fill} {...edge(theme)} />
      {part.style === 'jst-xh' && <Rect x={n(box.x + 0.8)} y={box.y + 0.8} width={n(box.w - 1.6)} height={box.h - 1.6} fill="#d6cfbd" />}
      {pins.map((_, i) => <G key={i} transform={`translate(${n((i - (pins.length - 1) / 2) * PITCH)} 0)`}><Contact style={part.style} /></G>)}
    </G>
  );
}

export const connector: PartDefinition<Connector> = {
  pins: (part) => Array.from({ length: part.pins }, (_, i) => String(i + 1)),
  describe: ({ style, pins }) => `${pins}-pin ${STYLES[style].name}`,
  misfit(part, pins) {
    if (part.style === 'jst-xh' && part.pins > 6) return 'has pins 2.5mm apart, so more than 6 do not line up with the holes';
    return pins.length < 2 || inALine(pins) ? null : 'needs neighbouring holes in a straight line';
  },
  footprint: (part, pins) => ({ boxes: [pins.length > 1 ? turnedBox(pins, body(part)) : { ...body(part), x: pins[0]!.x + body(part).x, y: pins[0]!.y + body(part).y }], raised: false }),
  takesWires: true,
  Front: Drawing,
  loose(part) {
    const { pins } = looseStanding(part.pins);
    const box = body(part);
    return { pins, view: { x: middle(pins).x + box.x - 0.4, y: box.y - 0.4, w: box.w + 0.8, h: box.h + 0.8 } };
  },
  ask: `(1, 2, 3...): value is ${Object.keys(STYLES).join(', ')}; neighbouring holes in a straight line, one per pin. A wire can go onto each pin: give the wire the same hole as the pin, in a later placement. Wires enter from the lower side when its holes run left to right. Use a screw-terminal for power and strips when they own one.`,
  read: ({ id, value, holes }) => ({ kind: 'connector', style: oneOf(value, Object.keys(STYLES) as ConnectorStyle[], `${id}'s value`), pins: holes.length }),
};
