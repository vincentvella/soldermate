import { breadboard, type BreadboardSize } from './breadboard.js';
import type { Surface } from './define.js';
import { perfboard } from './perfboard.js';
import { protoboard, type ProtoboardName } from './protoboard.js';

export type { Hole, Surface } from './define.js';

export type Board =
  /** "a1" to "j30" with row a at the bottom, and the rails "top+1", "top-1", "bottom+1", "bottom-1". Half size when `size` is left out; full has 63 columns, and mini has 17 and no rails. */
  | { kind: 'breadboard'; size?: BreadboardSize }
  /** Separate plated holes, "a1" at the bottom left, seen from the parts side. A 4 × 6 cm board is 20 columns by 14 rows. */
  | { kind: 'perfboard'; columns: number; rows: number; /** Phenolic instead of green. */ brown?: boolean }
  /** A solder board whose holes are already joined in strips, from `PROTOBOARDS`. Named like a perfboard's. */
  | { kind: 'protoboard'; name: ProtoboardName };

/** Whether parts are soldered to it, so it can also be worked on from beneath. */
export const isSoldered = (board?: Board) => board !== undefined && board.kind !== 'breadboard';

export function surface(board: Board = { kind: 'breadboard' }): Surface {
  if (board.kind === 'breadboard') return breadboard(board.size);
  return board.kind === 'perfboard' ? perfboard(board.columns, board.rows, board.brown) : protoboard(board.name);
}

/** Millimetres, with the edge `GuideStep` leaves for the outline when no device is wired to it. */
export function boardSize(board: Board): [width: number, height: number] {
  const { width, top, bottom } = surface(board);
  return [width + 0.4, bottom - top + 0.4];
}

/** Every hole a run through these corners passes over, in order, or null when a leg of it isn't straight along a row or column. */
export function holesAlong(board: Surface, corners: string[]): string[] | null {
  const passed = new Set(corners.slice(0, 1));
  for (let i = 1; i < corners.length; i++) {
    const [a, b] = [corners[i - 1]!, corners[i]!].map((name) => ({ row: name.charCodeAt(0), column: Number(name.slice(1)) })) as [Spot, Spot];
    if ((a.row !== b.row) === (a.column !== b.column)) return null;
    const steps = Math.abs(a.row - b.row) + Math.abs(a.column - b.column);
    for (let s = 1; s <= steps; s++) passed.add(String.fromCharCode(a.row + Math.sign(b.row - a.row) * s) + (a.column + Math.sign(b.column - a.column) * s));
  }
  return [...passed].every((name) => board.find(name)) ? [...passed] : null;
}
type Spot = { row: number; column: number };
