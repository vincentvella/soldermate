import { G, Path, Rect } from '#svg';
import { n, PITCH } from '../geometry.js';
import { Mark, type Surface } from './define.js';

const COLUMNS = 30;
const WIDTH = (COLUMNS + 1) * PITCH;
export const ROWS: Record<string, number> = { 'top+': 0, 'top-': 1, j: 3, i: 4, h: 5, g: 6, f: 7, e: 10, d: 11, c: 12, b: 13, a: 14, 'bottom+': 16, 'bottom-': 17 };

const columns = Array.from({ length: COLUMNS }, (_, i) => i + 1);
// One path for all the holes: hundreds of elements would be slow.
const HOLES = Object.values(ROWS).flatMap((row) => columns.map((c) => `M${n(c * PITCH - 0.4)} ${n(row * PITCH - 0.4)}h0.8v0.8h-0.8z`)).join('');

export const breadboard: Surface = {
  width: WIDTH,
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
  Drawing: ({ theme }) => (
    <>
      <Rect x={0} y={-PITCH} width={n(WIDTH)} height={n(19 * PITCH)} rx={1.5} fill={theme.board} stroke={theme.outline} strokeWidth={0.2} />
      {Object.entries(ROWS).map(([row, at]) => {
        const y = at * PITCH;
        const [rail, plus] = [row.length > 1, row.endsWith('+')];
        const color = !rail ? theme.text : plus ? theme.plus : theme.minus;
        const mark = row.endsWith('-') ? '−' : row.slice(-1);
        return (
          <G key={row}>
            <Mark x={1.1} y={y} size={1.4} fill={color}>{mark}</Mark>
            <Mark x={WIDTH - 1.1} y={y} size={1.4} fill={color}>{mark}</Mark>
            {rail && <Path d={`M${PITCH} ${n(y + (plus ? -1.2 : 1.2))}H${n(COLUMNS * PITCH)}`} stroke={color} strokeWidth={0.25} />}
          </G>
        );
      })}
      {columns.filter((c) => c % 5 === 0).map((c) => (
        <G key={c}>
          <Mark x={c * PITCH} y={2 * PITCH + 0.3} size={1.4} fill={theme.text}>{String(c)}</Mark>
          <Mark x={c * PITCH} y={15 * PITCH - 0.3} size={1.4} fill={theme.text}>{String(c)}</Mark>
        </G>
      ))}
      <Path d={HOLES} fill={theme.hole} />
    </>
  ),
};
