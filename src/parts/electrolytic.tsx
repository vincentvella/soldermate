import { Circle, Path, Rect } from '#svg';
import { disc, middle, n } from '../geometry.js';
import { cutCircle, FromAbove, Label, Legs, Line, stand } from '../shapes.js';
import { edge } from '../theme.js';
import { legsWithin3, looseStanding, type DrawingProps, type PartDefinition } from './define.js';

/** Positive, negative. */
export type Electrolytic = { kind: 'electrolytic'; value: string; /** Can size in mm; 5 × 6.6 when left out. */ diameter?: number; height?: number };

const CAN = '#27375c';
const STRIPE = '#c9ced8';
const size = (part: Electrolytic) => ({ w: part.diameter ?? 5, h: part.height ?? 6.6 });

function Front({ part, pins, theme }: DrawingProps<Electrolytic>) {
  const { x, y, facing } = stand(pins);
  const { w, h } = size(part);
  const band = w * 0.24;
  const stripe = x + facing * (w / 2 - band / 2 - 0.15);
  return (
    <>
      <Legs pins={pins} theme={theme} />
      <Rect x={n(x - w / 2)} y={n(y - h)} width={w} height={h} rx={0.5} fill={CAN} {...edge(theme)} />
      <Rect x={n(stripe - band / 2)} y={n(y - h + 0.1)} width={n(band)} height={n(h - 0.2)} fill={STRIPE} />
      {[0.25, 0.5, 0.75].map((up) => <Line key={up} from={{ x: stripe - 0.25, y: y - h * up }} to={{ x: stripe + 0.25, y: y - h * up }} color={CAN} width={0.3} />)}
      <Label x={x - facing * (band / 2)} y={y - h / 2} size={w * 0.3} width={h - 0.8} fill="#eef1f7" turn={-90}>{part.value}</Label>
    </>
  );
}

function Above({ part, pins, theme }: DrawingProps<Electrolytic>) {
  const r = size(part).w / 2;
  return (
    <>
      <FromAbove pins={pins} theme={theme}>
        <Circle r={r} fill={STRIPE} {...edge(theme)} />
        <Path d={cutCircle(r, r * 0.62)} fill={CAN} />
        <Line from={{ x: r * 0.8, y: -0.4 }} to={{ x: r * 0.8, y: 0.4 }} color={CAN} width={0.35} />
      </FromAbove>
      <Label {...middle(pins)} size={1.6} width={r * 1.2} fill="#eef1f7">{part.value}</Label>
    </>
  );
}

export const electrolytic: PartDefinition<Electrolytic> = {
  pins: () => ['+', '-'],
  describe: ({ value }) => `${value} electrolytic capacitor`,
  misfit: (_, pins) => legsWithin3(pins),
  footprint: (part, pins) => ({ boxes: disc(middle(pins), size(part).w), raised: false }),
  Front,
  Above,
  loose: (part) => looseStanding(2, size(part).w, size(part).h),
  ask: '(+, -): legs 1 to 3 holes apart. value like "100µF 16V", and size like "10x16" (can mm).',
  read({ value, size }) {
    const [diameter, height] = (size?.match(/[\d.]+/g) ?? []).map(Number);
    return { kind: 'electrolytic', value: value ?? '', ...(diameter && height ? { diameter, height } : {}) };
  },
};
