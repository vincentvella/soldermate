import { ceramicCode, isPrecision, resistorBands, type BandColor, type BandOptions } from './values.js';

export type LedColor = 'red' | 'green' | 'blue' | 'yellow' | 'white';
export type WireColor = 'red' | 'black' | 'blue' | 'green' | 'yellow' | 'orange' | 'white';

/** Pins are in the order listed here, which is also the order of `holes` in a guide. */
export type Part =
  /** Two interchangeable ends. */
  | ({ kind: 'resistor'; value: string } & BandOptions)
  /** Two interchangeable legs. */
  | { kind: 'ceramic'; value: string }
  /** Positive, negative. */
  | { kind: 'electrolytic'; value: string }
  /** Anode, cathode (the striped end). */
  | { kind: 'diode'; name: string }
  /** Anode, cathode. */
  | { kind: 'led'; color: LedColor }
  /** TO-92, left to right with the flat side facing you. Which leg is the base depends on the part: check its datasheet. */
  | { kind: 'transistor'; name: string }
  /** 6mm push button across the gap: f and e of one column, then f and e two columns right. Each column's pair is always joined; pressing joins the two pairs. */
  | { kind: 'button' }
  /** Two interchangeable ends. */
  | { kind: 'wire'; color: WireColor };

export type Theme = { lead: string; outline: string; board: string; hole: string; text: string; accent: string; plus: string; minus: string };

const light: Theme = { lead: '#85888d', outline: '#5d5853', board: '#f6f2ea', hole: '#4b4641', text: '#6b645c', accent: '#c2410c', plus: '#c8322b', minus: '#2856a8' };
const dark: Theme = { lead: '#b4b8bd', outline: '#8f8880', board: '#2c2724', hole: '#0f0d0c', text: '#a89f95', accent: '#ff9a5c', plus: '#ef6b64', minus: '#7ba4ee' };

/** `auto` follows the page's CSS `color-scheme`. It needs a browser: use `light` or `dark` in React Native. */
export const themes = {
  light,
  dark,
  auto: Object.fromEntries(Object.entries(light).map(([k, v]) => [k, `light-dark(${v}, ${dark[k as keyof Theme]})`])) as Theme,
};

export type Point = { x: number; y: number };
/** Distance between breadboard holes. All drawing is in millimetres. */
export const PITCH = 2.54;

const BANDS: Record<BandColor, string> = {
  black: '#1b1b1b', brown: '#7a4320', red: '#c8322b', orange: '#e87a1d', yellow: '#ecc92c', green: '#2f8a4c',
  blue: '#2856a8', violet: '#7c4a9e', grey: '#77777a', white: '#fbfbfb', gold: '#a8842c', silver: '#c3c5c8',
};
const LEDS: Record<LedColor, string> = { red: '#e23d36', green: '#35a853', blue: '#3b74e0', yellow: '#f0c02e', white: '#eef1f4' };
const WIRES: Record<WireColor, string> = { red: '#d23b33', black: '#2b2b2b', blue: '#2f63bd', green: '#2f8a4c', yellow: '#e3b92a', orange: '#e87a1d', white: '#f2f2f2' };

export const n = (v: number) => String(Number(v.toFixed(2)));
export const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const isGlass = (name: string) => /1N4148|1N914|zener/i.test(name);

const line = (a: Point, b: Point, color: string, width: number) =>
  `<path d="M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
/** Text centred on a point, shrunk to fit `width`. */
const label = (s: string, x: number, y: number, size: number, width: number, fill: string, turn = '') => {
  const fit = Math.min(size, width / (s.length * 0.62));
  return `<text x="${n(x)}" y="${n(y + fit * 0.35)}" font-family="Helvetica, Arial, sans-serif" font-size="${n(fit)}" text-anchor="middle" fill="${fill}"${turn}>${escape(s)}</text>`;
};

/** A body lying on its leads, drawn along +x around 0,0 and turned to run from the first pin to the second. */
function lying(a: Point, b: Point, theme: Theme, body: string) {
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return `${line(a, b, theme.lead, 0.5)}<g transform="translate(${n((a.x + b.x) / 2)} ${n((a.y + b.y) / 2)}) rotate(${n(angle)})">${body}</g>`;
}

/** Where a standing body sits above its legs, and the legs up to it. */
function standing(pins: Point[], theme: Theme, spread = 1) {
  const x = pins.reduce((sum, p) => sum + p.x, 0) / pins.length;
  const y = Math.min(...pins.map((p) => p.y)) - 2.2;
  const legs = pins.map((p) => line(p, { x: x + (p.x - x) * spread, y: y - 0.3 }, theme.lead, 0.5)).join('');
  return { x, y, legs, facing: pins[pins.length - 1]!.x < pins[0]!.x ? -1 : 1 };
}

// From @wokwi/elements (MIT, Copyright (c) 2020 Uri Shaked); see LICENSE.
const RESISTOR_BODY =
  'm4.6918 0c-1.0586 0-1.9185 0.67468-1.9185 1.5022 0 0.82756 0.85995 1.4978 1.9185 1.4978 0.4241 0 0.81356-0.11167 1.1312-0.29411h4.0949c0.31802 0.18313 0.71075 0.29411 1.1357 0.29411 1.0586 0 1.9185-0.67015 1.9185-1.4978 0-0.8276-0.85995-1.5022-1.9185-1.5022-0.42499 0-0.81773 0.11098-1.1357 0.29411h-4.0949c-0.31765-0.18244-0.7071-0.29411-1.1312-0.29411z';

function resistor(part: Extract<Part, { kind: 'resistor' }>, theme: Theme) {
  const bands = resistorBands(part.value, part) ?? [];
  const known = part.tolerance !== undefined && bands.length > 3;
  const film = part.digits === 3 || isPrecision(part.tolerance);
  const band = (color: BandColor, x: number, half: number) => `<rect x="${n(x - 0.45)}" y="${1.5 - half}" width="0.9" height="${half * 2}" fill="${BANDS[color]}"/>`;
  const drawn = bands.map((color, i) => {
    if (bands.length === 1) return band(color, 7.87, 1.2);
    if (i === 0) return band(color, 4.69, 1.42);
    if (known && i === bands.length - 1) return band(color, 11.05, 1.42);
    return band(color, 4.9 + i * 1.4, 1.2);
  });
  return (
    `<g transform="scale(0.65) translate(-7.87 -1.5)"><path d="${RESISTOR_BODY}" fill="${film ? '#8fb8cf' : '#dcc39a'}"/>` +
    `${drawn.join('')}<rect x="3.9" y="0.55" width="8" height="0.4" rx="0.2" fill="#ffffff" opacity="0.35"/>` +
    `<path d="${RESISTOR_BODY}" fill="none" stroke="${theme.outline}" stroke-width="0.2"/></g>`
  );
}

/** One part between its pins, as SVG markup without the <svg>. */
export function drawPart(part: Part, pins: Point[], theme: Theme): string {
  const [a, b] = pins as [Point, Point];
  const edge = `stroke="${theme.outline}" stroke-width="0.15"`;
  switch (part.kind) {
    case 'wire':
      return line(a, b, theme.outline, 1.1) + line(a, b, WIRES[part.color], 0.85);
    case 'resistor':
      return lying(a, b, theme, resistor(part, theme));
    case 'diode': {
      const [w, h, fill, stripe] = isGlass(part.name) ? [4, 1.8, '#d98a52', '#1b1b1b'] : [5.2, 2.6, '#262626', '#c3c5c8'];
      return lying(a, b, theme,
        `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="0.35" fill="${fill}" ${edge}/>` +
        `<rect x="${n(w / 2 - 1.2)}" y="${-h / 2}" width="0.75" height="${h}" fill="${stripe}"/>`);
    }
    case 'ceramic': {
      const { x, y, legs } = standing(pins, theme);
      const code = ceramicCode(part.value);
      return `${legs}<circle cx="${n(x)}" cy="${n(y - 2.2)}" r="2.6" fill="#d9994c" ${edge}/>${code ? label(code, x, y - 2.2, 1.7, 4.2, '#4a2a0c') : ''}`;
    }
    case 'electrolytic': {
      const { x, y, legs, facing } = standing(pins, theme);
      const stripe = x + facing * 1.75;
      const text = x - facing * 0.65;
      return (
        `${legs}<rect x="${n(x - 2.5)}" y="${n(y - 6.6)}" width="5" height="6.6" rx="0.5" fill="#27375c" ${edge}/>` +
        `<rect x="${n(stripe - 0.6)}" y="${n(y - 6.5)}" width="1.2" height="6.4" fill="#c9ced8"/>` +
        [1.6, 3.3, 5].map((up) => line({ x: stripe - 0.25, y: y - up }, { x: stripe + 0.25, y: y - up }, '#27375c', 0.3)).join('') +
        label(part.value, text, y - 3.3, 1.5, 5.8, '#eef1f7', ` transform="rotate(-90 ${n(text)} ${n(y - 3.3)})"`)
      );
    }
    case 'led': {
      const { x, y, legs, facing } = standing(pins, theme);
      const fill = LEDS[part.color];
      // The rim is cut flat on the cathode side, as on the real part.
      const rim = facing === 1 ? x - 2.95 : x - 2.5;
      return (
        `${legs}<path d="M${n(x - 2.5)} ${n(y - 0.9)}V${n(y - 4.3)}a2.5 2.5 0 0 1 5 0V${n(y - 0.9)}Z" fill="${fill}" ${edge}/>` +
        `<rect x="${n(rim)}" y="${n(y - 1)}" width="5.45" height="1" rx="0.2" fill="${fill}" ${edge}/>` +
        `<path d="M${n(x - 1.5)} ${n(y - 1.8)}V${n(y - 4.3)}a1.5 1.5 0 0 1 1 -1.4" stroke="#ffffff" stroke-width="0.5" stroke-linecap="round" fill="none" opacity="0.6"/>`
      );
    }
    case 'transistor': {
      const { x, y, legs, facing } = standing(pins, theme, 0.5);
      return (
        `${legs}<path d="M${n(x - 2.3)} ${n(y)}V${n(y - 3.7)}l0.6 -0.7h3.4l0.6 0.7V${n(y)}Z" fill="#2a2a2a" ${edge}/>` +
        // Seen from behind there is no flat side, so no printing.
        (facing === 1 ? label(part.name, x, y - 1.9, 1.2, 4, '#d6d6d6') : '')
      );
    }
    case 'button': {
      const x = (a.x + pins[2]!.x) / 2;
      const y = (a.y + b.y) / 2;
      return (
        pins.map((p) => line(p, { x: p.x, y }, theme.lead, 0.7)).join('') +
        `<rect x="${n(x - 3)}" y="${n(y - 3)}" width="6" height="6" rx="0.4" fill="#2f2f31" ${edge}/>` +
        `<rect x="${n(x - 2.5)}" y="${n(y - 2.5)}" width="5" height="5" rx="0.3" fill="#b9bcc0"/><circle cx="${n(x)}" cy="${n(y)}" r="1.75" fill="#1f1f20"/>`
      );
    }
  }
}

/** "470Ω resistor (yellow, violet, brown)": what to look for in the drawer. */
export function describe(part: Part): string {
  switch (part.kind) {
    case 'resistor': {
      const bands = resistorBands(part.value, part);
      return `${part.value} resistor${bands ? ` (${bands.join(', ')})` : ''}`;
    }
    case 'ceramic': {
      const code = ceramicCode(part.value);
      return `${part.value} ceramic capacitor${code && code !== part.value ? ` (marked ${code})` : ''}`;
    }
    case 'electrolytic':
      return `${part.value} electrolytic capacitor`;
    case 'diode':
      return `${part.name} diode`;
    case 'led':
      return `${part.color} LED`;
    case 'transistor':
      return `${part.name} transistor`;
    case 'button':
      return 'push button';
    case 'wire':
      return `${part.color} jumper wire`;
  }
}

/** Pin names in hole order. A button's joined legs share a name. */
export const PINS: Record<Part['kind'], string[]> = {
  resistor: ['1', '2'], ceramic: ['1', '2'], electrolytic: ['+', '-'], diode: ['A', 'K'], led: ['A', 'K'],
  transistor: ['1', '2', '3'], button: ['1', '1', '2', '2'], wire: ['1', '2'],
};
export const pinCount = (part: Part) => PINS[part.kind].length;

export type DrawOptions = { theme?: Theme; /** Pixels per millimetre. */ scale?: number };

export const svg = (x: number, y: number, w: number, h: number, scale: number, title: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(x)} ${n(y)} ${n(w)} ${n(h)}" width="${n(w * scale)}" height="${n(h * scale)}" role="img" aria-label="${escape(title)}">${body}</svg>`;

/** One part on its own, to scale with every other part at the same `scale`. */
export function partSvg(part: Part, { theme = themes.auto, scale = 6 }: DrawOptions = {}): string {
  const lies = part.kind === 'resistor' || part.kind === 'diode' || part.kind === 'wire';
  if (lies) return svg(-0.5, -1.6, 4 * PITCH + 1, 3.2, scale, describe(part), drawPart(part, [{ x: 0, y: 0 }, { x: 4 * PITCH, y: 0 }], theme));
  if (part.kind === 'button') {
    const [w, h] = [2 * PITCH, 3 * PITCH];
    return svg(-0.6, -0.6, w + 1.2, h + 1.2, scale, describe(part), drawPart(part, [{ x: 0, y: 0 }, { x: 0, y: h }, { x: w, y: 0 }, { x: w, y: h }], theme));
  }
  const pins = Array.from({ length: pinCount(part) }, (_, i) => ({ x: i * PITCH, y: 0 }));
  return svg(((pins.length - 1) * PITCH) / 2 - 3.2, -9.2, 6.4, 9.6, scale, describe(part), drawPart(part, pins, theme));
}
