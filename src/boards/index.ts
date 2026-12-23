import { breadboard } from './breadboard.js';
import type { Surface } from './define.js';
import { perfboard } from './perfboard.js';

export type { Hole, Surface } from './define.js';

export type Board =
  /** Half size: "a1" to "j30" with row a at the bottom, and the rails "top+1", "top-1", "bottom+1", "bottom-1". */
  | { kind: 'breadboard' }
  /** Separate plated holes, "a1" at the bottom left, seen from the parts side. A 4 × 6 cm board is 20 columns by 14 rows. */
  | { kind: 'perfboard'; columns: number; rows: number };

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
