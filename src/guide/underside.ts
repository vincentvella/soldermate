import { holesAlong, surface } from '../boards/index.js';
import { isOffBoard, isUnder, placements, type Guide, type Placement } from './model.js';

/** One bare wire or insulated wire to solder beneath the board. Its number and color match the drawing. */
export type Join = { number: number; color: string; placement: Placement; /** Every hole it passes, in order. */ path: string[]; /** Where to solder it. */ solder: string[]; text: string };

/** Easy to tell apart on a green board; the numbers say the same without color. */
const COLORS = ['#ffb13d', '#5bc8ff', '#ff86c0', '#f5f06a', '#c9a8ff', '#7df0c8', '#ff9580', '#b9e07a'];
const sentence = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join());

/** What a step joins beneath the board, in the order it is numbered; empty for a step on the parts side. */
export function underside(guide: Guide, step: number): Join[] {
  const add = guide.steps[step]?.add ?? [];
  if (!add.length || !add.every((p) => isUnder(p.part))) return [];
  const board = surface(guide.board);
  const along = ({ part, holes }: Placement) => (part.kind === 'trace' ? (holesAlong(board, holes) ?? holes) : holes.filter((name) => !isOffBoard(name)));
  // Every hole something is already in or passes over, so a run is soldered where it meets a leg, a wire end or another run.
  const earlier = placements({ ...guide, steps: guide.steps.slice(0, step) }).flatMap(along);
  return add.map((placement, i) => {
    const { part, holes } = placement;
    const wire = part.kind === 'wire';
    const path = along(placement);
    const joints = new Set([...holes, ...earlier, ...add.filter((p) => p !== placement).flatMap(along)]);
    const solder = path.filter((name) => joints.has(name));
    const what = part.kind === 'wire' ? `${part.color} insulated wire` : 'bare wire';
    return {
      number: i + 1,
      color: COLORS[i % COLORS.length]!,
      placement,
      path,
      solder,
      text: wire ? `${what} from ${holes.join(' to ')}. Solder only its two ends.` : `${what} from ${holes.join(' to ')}. Solder at ${sentence(solder)}.`,
    };
  });
}
