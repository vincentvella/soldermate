import { n, PITCH, type Point, type Theme } from './draw.js';

export type Board =
  /** Half size: "a1" to "j30" with row a at the bottom, and the rails "top+1", "top-1", "bottom+1", "bottom-1". */
  | { kind: 'breadboard' }
  /** Separate plated holes, "a1" at the bottom left, seen from the parts side. A 4 × 6 cm board is 20 columns by 14 rows. */
  | { kind: 'perfboard'; columns: number; rows: number };

/** A hole, and the name of everything the board itself joins it to. */
export type Hole = Point & { net: string };
export type Surface = {
  width: number;
  top: number;
  bottom: number;
  find(name: string): Hole | null;
  /** `flipped` is the underside, as you see it after turning the board over sideways. */
  draw(theme: Theme, flipped: boolean): string;
};

const text = (s: string, x: number, y: number, size: number, fill: string) =>
  `<text x="${n(x)}" y="${n(y + size * 0.35)}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" text-anchor="middle" fill="${fill}">${s}</text>`;

const COLUMNS = 30;
export const ROWS: Record<string, number> = { 'top+': 0, 'top-': 1, j: 3, i: 4, h: 5, g: 6, f: 7, e: 10, d: 11, c: 12, b: 13, a: 14, 'bottom+': 16, 'bottom-': 17 };

const breadboard: Surface = {
  width: (COLUMNS + 1) * PITCH,
  top: -PITCH,
  bottom: 18 * PITCH,
  find(name) {
    const m = name.match(/^([a-j]|top[+-]|bottom[+-])([1-9]\d?)$/);
    const column = Number(m?.[2]);
    if (!m || column > COLUMNS) return null;
    const row = m[1]!;
    const net = row.length > 1 ? row : `${row < 'f' ? 'lower' : 'upper'} ${column}`;
    return { x: column * PITCH, y: ROWS[row]! * PITCH, net };
  },
  draw(theme) {
    const parts = [`<rect x="0" y="${-PITCH}" width="${n(this.width)}" height="${n(19 * PITCH)}" rx="1.5" fill="${theme.board}" stroke="${theme.outline}" stroke-width="0.2"/>`];
    let holes = '';
    for (const [row, at] of Object.entries(ROWS)) {
      const y = at * PITCH;
      for (let c = 1; c <= COLUMNS; c++) holes += `M${n(c * PITCH - 0.4)} ${n(y - 0.4)}h0.8v0.8h-0.8z`;
      const color = row.endsWith('+') ? theme.plus : row.endsWith('-') ? theme.minus : theme.text;
      const mark = row.endsWith('-') ? '−' : row.slice(-1);
      parts.push(text(mark, 1.1, y, 1.4, color), text(mark, this.width - 1.1, y, 1.4, color));
      if (row.length > 1) {
        const rule = n(y + (row.endsWith('+') ? -1.2 : 1.2));
        parts.push(`<path d="M${PITCH} ${rule}H${n(COLUMNS * PITCH)}" stroke="${color}" stroke-width="0.25"/>`);
      }
    }
    for (let c = 5; c <= COLUMNS; c += 5) parts.push(text(String(c), c * PITCH, 2 * PITCH + 0.3, 1.4, theme.text), text(String(c), c * PITCH, 15 * PITCH - 0.3, 1.4, theme.text));
    parts.push(`<path d="${holes}" fill="${theme.hole}"/>`);
    return parts.join('');
  },
};

const perfboard = (columns: number, rows: number): Surface => ({
  width: (columns + 1) * PITCH,
  top: -PITCH,
  bottom: rows * PITCH,
  find(name) {
    const m = name.match(/^([a-z])([1-9]\d?)$/);
    const row = m ? m[1]!.charCodeAt(0) - 97 : rows;
    const column = Number(m?.[2]);
    return row < rows && column <= columns ? { x: column * PITCH, y: (rows - 1 - row) * PITCH, net: name } : null;
  },
  draw(theme, flipped) {
    const parts = [`<rect x="0" y="${-PITCH}" width="${n(this.width)}" height="${n((rows + 1) * PITCH)}" rx="1.5" fill="${theme.perf}" stroke="${theme.outline}" stroke-width="0.2"/>`];
    let dots = '';
    for (let r = 0; r < rows; r++) {
      const y = (rows - 1 - r) * PITCH;
      const letter = String.fromCharCode(97 + r);
      parts.push(text(letter, 0.8, y, 1.3, theme.print), text(letter, this.width - 0.8, y, 1.3, theme.print));
      for (let c = 1; c <= columns; c++) dots += `M${n(c * PITCH)} ${n(y)}h0.01`;
    }
    for (let c = 1; c <= columns; c++) {
      const x = (flipped ? columns + 1 - c : c) * PITCH;
      parts.push(text(String(c), x, -PITCH + 0.8, 1.2, theme.print), text(String(c), x, rows * PITCH - 0.8, 1.2, theme.print));
    }
    const round = (color: string, width: number) => `<path d="${dots}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
    return parts.join('') + round(theme.pad, 1.7) + round(theme.hole, 0.9);
  },
});

export const surface = (board: Board = { kind: 'breadboard' }): Surface => (board.kind === 'breadboard' ? breadboard : perfboard(board.columns, board.rows));

/** Every hole a run through these corners passes over, or null when a leg of it isn't straight along a row or column. */
export function holesAlong(board: Surface, corners: string[]): string[] | null {
  const passed = new Set(corners);
  for (let i = 1; i < corners.length; i++) {
    const [a, b] = [corners[i - 1]!, corners[i]!].map((name) => ({ row: name.charCodeAt(0), column: Number(name.slice(1)) })) as [Spot, Spot];
    if ((a.row !== b.row) === (a.column !== b.column)) return null;
    const steps = Math.abs(a.row - b.row) + Math.abs(a.column - b.column);
    for (let s = 1; s < steps; s++) passed.add(String.fromCharCode(a.row + Math.sign(b.row - a.row) * s) + (a.column + Math.sign(b.column - a.column) * s));
  }
  return [...passed].every((name) => board.find(name)) ? [...passed] : null;
}
type Spot = { row: number; column: number };
