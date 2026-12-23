import { G, Path, Rect } from '#svg';
import { n, PITCH } from '../geometry.js';
import { Mark, type Surface } from './define.js';

const letter = (row: number) => String.fromCharCode(97 + row);

export function perfboard(columns: number, rows: number): Surface {
  const width = (columns + 1) * PITCH;
  const across = Array.from({ length: columns }, (_, i) => i + 1);
  const up = Array.from({ length: rows }, (_, i) => i);
  const yOf = (row: number) => (rows - 1 - row) * PITCH;
  const dots = up.flatMap((row) => across.map((c) => `M${n(c * PITCH)} ${n(yOf(row))}h0.01`)).join('');
  return {
    width,
    top: -PITCH,
    bottom: rows * PITCH,
    find(name) {
      const m = name.match(/^([a-z])([1-9]\d?)$/);
      const row = m ? m[1]!.charCodeAt(0) - 97 : rows;
      const column = Number(m?.[2]);
      return row < rows && column <= columns ? { x: column * PITCH, y: yOf(row), net: name } : null;
    },
    Drawing: ({ theme, flipped }) => (
      <>
        <Rect x={0} y={-PITCH} width={n(width)} height={n((rows + 1) * PITCH)} rx={1.5} fill={theme.perf} stroke={theme.outline} strokeWidth={0.2} />
        {up.map((row) => (
          <G key={row}>
            <Mark x={0.8} y={yOf(row)} size={1.3} fill={theme.print}>{letter(row)}</Mark>
            <Mark x={width - 0.8} y={yOf(row)} size={1.3} fill={theme.print}>{letter(row)}</Mark>
          </G>
        ))}
        {across.map((c) => {
          const x = (flipped ? columns + 1 - c : c) * PITCH;
          return (
            <G key={c}>
              <Mark x={x} y={-PITCH + 0.8} size={1.2} fill={theme.print}>{String(c)}</Mark>
              <Mark x={x} y={rows * PITCH - 0.8} size={1.2} fill={theme.print}>{String(c)}</Mark>
            </G>
          );
        })}
        <Path d={dots} stroke={theme.pad} strokeWidth={1.7} strokeLinecap="round" fill="none" />
        <Path d={dots} stroke={theme.hole} strokeWidth={0.9} strokeLinecap="round" fill="none" />
      </>
    ),
  };
}
