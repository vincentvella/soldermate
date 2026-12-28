import { G, Path, Rect } from '#svg';
import { n, PITCH } from '../geometry.js';
import { Print } from '../shapes.js';
import { upTo, type Surface } from './define.js';

/** Columns in each size, and whether it has rails. */
export const BREADBOARDS = { half: { columns: 30, rails: true }, full: { columns: 63, rails: true }, mini: { columns: 17, rails: false } };
export type BreadboardSize = keyof typeof BREADBOARDS;
export const ROWS: Record<string, number> = { 'top+': 0, 'top-': 1, j: 3, i: 4, h: 5, g: 6, f: 7, e: 10, d: 11, c: 12, b: 13, a: 14, 'bottom+': 16, 'bottom-': 17 };

export function breadboard(size: BreadboardSize = 'half'): Surface {
  const { columns: count, rails } = BREADBOARDS[size];
  const width = (count + 1) * PITCH;
  const columns = upTo(count);
  const rows = Object.entries(ROWS).filter(([row]) => rails || row.length === 1);
  const [top, bottom] = rails ? [-1, 18] : [1.5, 15.5];
  // One path for all the holes: hundreds of elements would be slow.
  const holes = rows.flatMap(([, row]) => columns.map((c) => `M${n(c * PITCH - 0.4)} ${n(row * PITCH - 0.4)}h0.8v0.8h-0.8z`)).join('');
  return {
    width,
    top: top * PITCH,
    bottom: bottom * PITCH,
    find(name) {
      const m = name.match(/^([a-j]|top[+-]|bottom[+-])([1-9]\d?)$/);
      const column = Number(m?.[2]);
      if (!m || column > count || (!rails && m[1]!.length > 1)) return null;
      const row = m[1]!;
      const net = row.length > 1 ? row : `${row < 'f' ? 'lower' : 'upper'} ${column}`;
      return { x: column * PITCH, y: ROWS[row]! * PITCH, net };
    },
    Drawing: ({ theme }) => (
      <>
        <Rect x={0} y={n(top * PITCH)} width={n(width)} height={n((bottom - top) * PITCH)} rx={1.5} fill={theme.board} stroke={theme.outline} strokeWidth={0.2} />
        {rows.map(([row, at]) => {
          const y = at * PITCH;
          const [rail, plus] = [row.length > 1, row.endsWith('+')];
          const color = !rail ? theme.text : plus ? theme.plus : theme.minus;
          const mark = row.endsWith('-') ? '−' : row.slice(-1);
          return (
            <G key={row}>
              <Print x={1.1} y={y} size={1.4} fill={color}>{mark}</Print>
              <Print x={width - 1.1} y={y} size={1.4} fill={color}>{mark}</Print>
              {rail && <Path d={`M${PITCH} ${n(y + (plus ? -1.2 : 1.2))}H${n(count * PITCH)}`} stroke={color} strokeWidth={0.25} />}
            </G>
          );
        })}
        {columns.filter((c) => c % 5 === 0).map((c) => (
          <G key={c}>
            <Print x={c * PITCH} y={2 * PITCH + 0.3} size={1.4} fill={theme.text}>{String(c)}</Print>
            <Print x={c * PITCH} y={15 * PITCH - 0.3} size={1.4} fill={theme.text}>{String(c)}</Print>
          </G>
        ))}
        <Path d={holes} fill={theme.hole} />
      </>
    ),
  };
}
