// What a part's value looks like when it is printed on the part.

const DIGITS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'] as const;
export type BandColor = (typeof DIGITS)[number] | 'gold' | 'silver';

const TOLERANCE: Record<number, BandColor> = { 0.1: 'violet', 0.25: 'blue', 0.5: 'green', 1: 'brown', 2: 'red', 5: 'gold', 10: 'silver' };

/** "4.7kΩ", "10K ohm", "4k7", "220R" in ohms; null when it isn't a plain resistance. */
function parseOhms(value: string) {
  const v = value.replace(/±?\s*\d+(\.\d+)?\s*%|metal.?film/gi, '').replace(/ohms?|[ΩΩω]/gi, '').trim();
  const m = v.match(/^(\d+)(?:\.(\d+))?\s*([kKMR]?)(\d*)$/);
  if (!m || (m[4] && (m[2] || !m[3]))) return null;
  const scale = { k: 1e3, K: 1e3, M: 1e6 }[m[3]!] ?? 1;
  return Number(`${m[1]}.${m[2] || m[4] || 0}`) * scale;
}

export type BandOptions = {
  /** Percent. Adds the tolerance band; leave it out when unknown and no band is drawn for it. */
  tolerance?: number;
  /** Value digits: 3 on metal film (the default at 2% or tighter), otherwise 2 where they are enough. */
  digits?: 2 | 3;
};

/** Colour bands in reading order, or null when the value can't be read or has no colour code. */
export function resistorBands(value: string, { tolerance, digits }: BandOptions = {}): BandColor[] | null {
  const ohms = parseOhms(value);
  if (ohms === null) return null;
  if (ohms === 0) return ['black'];
  const last = tolerance === undefined ? undefined : TOLERANCE[tolerance];
  for (const count of digits ? [digits] : isPrecision(tolerance) ? [3] : [2, 3]) {
    const text = ohms.toExponential(count - 1);
    if (Math.abs(Number(text) - ohms) > ohms * 1e-9) continue; // needs more digits than this code has
    const [mantissa, exponent] = text.split('e') as [string, string];
    const power = Number(exponent) - (count - 1);
    const multiplier = power === -1 ? 'gold' : power === -2 ? 'silver' : DIGITS[power];
    if (!multiplier) return null;
    const bands: BandColor[] = [...mantissa.replace('.', '')].map((d) => DIGITS[Number(d)]!);
    return last ? [...bands, multiplier, last] : [...bands, multiplier];
  }
  return null;
}

export const isPrecision = (tolerance?: number) => tolerance !== undefined && tolerance <= 2;

/** "100nF", "0.1uF", "4n7" as printed on a ceramic disc ("104", "472"); a bare "104" is already a code. Null when unreadable. */
export function ceramicCode(value: string): string | null {
  const v = value.trim();
  if (/^\d{3}$/.test(v)) return v;
  const m = v.match(/^(\d+)(?:\.(\d+))?\s*([pnuµμ])(\d*)\s*F?$/i);
  if (!m || (m[4] && m[2])) return null;
  const scale = { p: 1, n: 1e3 }[m[3]!.toLowerCase()] ?? 1e6;
  const pf = Number(`${m[1]}.${m[2] || m[4] || 0}`) * scale;
  if (pf <= 0) return null;
  if (pf < 100) return String(Number(pf.toFixed(2)));
  const text = pf.toExponential(1);
  if (Math.abs(Number(text) - pf) > pf * 1e-9) return null;
  const [mantissa, exponent] = text.split('e') as [string, string];
  const zeros = Number(exponent) - 1;
  return zeros > 7 ? null : mantissa.replace('.', '') + zeros; // 8 and 9 mean fractions in this code
}
