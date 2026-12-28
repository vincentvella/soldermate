import { Path, Rect } from '#svg';
import { n, PITCH } from '../geometry.js';
import { dots, EdgeNames, upTo, type Surface } from './define.js';

/** Bare phenolic board, the cheap kind. */
const BROWN = '#a5683a';

export function perfboard(columns: number, rows: number, brown = false): Surface {
  const width = (columns + 1) * PITCH;
  const [top, bottom] = [-PITCH, rows * PITCH];
  const yOf = (row: number) => (rows - 1 - row) * PITCH;
  const lettered = upTo(rows).map((r) => ({ name: String.fromCharCode(96 + r), y: yOf(r - 1) }));
  const holes = dots(lettered.flatMap(({ y }) => upTo(columns).map((c) => ({ x: c * PITCH, y }))));
  return {
    width,
    top,
    bottom,
    find(name) {
      const m = name.match(/^([a-z])([1-9]\d?)$/);
      const row = m ? m[1]!.charCodeAt(0) - 97 : rows;
      const column = Number(m?.[2]);
      return row < rows && column <= columns ? { x: column * PITCH, y: yOf(row), net: name } : null;
    },
    Drawing: ({ theme, flipped }) => (
      <>
        <Rect x={0} y={top} width={n(width)} height={n(bottom - top)} rx={1.5} fill={brown ? BROWN : theme.perf} stroke={theme.outline} strokeWidth={0.2} />
        <EdgeNames rows={lettered} columns={upTo(columns).map((c) => ({ name: String(c), x: (flipped ? columns + 1 - c : c) * PITCH }))} width={width} top={top} bottom={bottom} theme={theme} />
        <Path d={holes} stroke={theme.pad} strokeWidth={1.7} strokeLinecap="round" fill="none" />
        <Path d={holes} stroke={theme.hole} strokeWidth={0.9} strokeLinecap="round" fill="none" />
      </>
    ),
  };
}
