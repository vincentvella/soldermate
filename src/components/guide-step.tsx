import type { ReactNode } from 'react';

import { Circle, G, Path, Text, useTheme } from '#svg';
import { isSoldered, surface, type Surface } from '../boards/index.js';
import { findPad } from '../devices/index.js';
import { distance, middle, n, type Point } from '../geometry.js';
import { arrange, beside, depth, leavesDown, wirePath, type Arrangement } from '../guide/arrange.js';
import { isOffBoard, isUnder, placements, type Guide, type Placement } from '../guide/model.js';
import { underside, type Join } from '../guide/underside.js';
import { definition, describe, pinNames } from '../parts/index.js';
import { Cable, Label } from '../shapes.js';
import type { Theme } from '../theme.js';
import { DeviceBody } from './device.js';
import { Drawing, type DrawingOptions } from './drawing.js';

/** What every placement in one drawing shares. */
type Scene = { guide: Guide; board: Surface; arrangement: Arrangement; flipped: boolean; theme: Theme };

/** Where a placement's holes are in the drawing, leaving out ends that are off the board. */
const pinsOf = ({ holes }: Placement, { board, flipped }: Scene): Point[] =>
  holes.filter((name) => !isOffBoard(name)).map((name) => {
    const hole = board.find(name);
    if (!hole) throw new RangeError(`No hole ${name} on the board`);
    return { x: flipped ? board.width - hole.x : hole.x, y: hole.y };
  });

/** A wire with an end off the board: to a drawn device, or to a label at the board's edge. */
function OffBoardWire({ placement, label, scene }: { placement: Placement; label: string; scene: Scene }) {
  const { guide, board, arrangement, flipped, theme } = scene;
  const { part, holes } = placement;
  if (part.kind !== 'wire') return null;
  const run = flipped ? null : wirePath(board, guide.devices ?? [], arrangement, holes);
  if (run) return <Cable d={run} color={part.color} theme={theme} />;
  const [hole] = pinsOf(placement, scene);
  if (!hole) return null; // runs between two devices, out of sight here
  const down = leavesDown(guide, board, arrangement, hole, label);
  const y = down ? board.bottom + 1 : board.top - 1;
  return (
    <>
      <Cable d={`M${n(hole.x)} ${n(hole.y)}L${n(hole.x)} ${n(y)}`} color={part.color} theme={theme} />
      <Text transform={`translate(${n(hole.x + 0.5)} ${n(y + (down ? 1 : -1))}) rotate(-90)`} fontFamily="Helvetica, Arial, sans-serif" fontSize={1.5} textAnchor={down ? 'end' : 'start'} fill={theme.text}>
        {label.slice(1)}
      </Text>
    </>
  );
}

function Placed({ placement, scene }: { placement: Placement; scene: Scene }) {
  const { part, holes } = placement;
  const label = holes.find(isOffBoard);
  if (label && part.kind === 'wire') return <OffBoardWire placement={placement} label={label} scene={scene} />;
  const pins = pinsOf(placement, scene);
  const count = pinNames(part).length;
  if (part.kind === 'trace' ? pins.length < 2 : pins.length !== count) throw new RangeError(`${describe(part)} needs ${count || 'at least 2'} holes`);
  const { Front, Above = Front } = definition(part);
  const View = isSoldered(scene.guide.board) ? Above : Front;
  return <View part={part} pins={pins} theme={scene.theme} />;
}

function Layer({ list, scene, opacity }: { list: Placement[]; scene: Scene; opacity?: number }) {
  return <G opacity={opacity}>{list.map((placement, i) => <Placed key={i} placement={placement} scene={scene} />)}</G>;
}

function Dots({ list, scene, children }: { list: Placement[]; scene: Scene; children: (at: { cx: string; cy: string }) => ReactNode }) {
  return list.flatMap((p) => pinsOf(p, scene)).map((p, i) => <G key={i}>{children({ cx: n(p.x), cy: n(p.y) })}</G>);
}

/** Where each number goes: on its own run, away from solder joints, other runs and other numbers. */
function badges(joins: Join[], scene: Scene): Point[] {
  const at = (join: Join, names: string[]) => pinsOf({ ...join.placement, holes: names }, scene);
  const joints = joins.flatMap((join) => at(join, join.solder));
  const placed: Point[] = [];
  for (const join of joins) {
    const holes = at(join, join.path);
    const others = joins.filter((other) => other !== join).flatMap((other) => at(other, other.path));
    const near = (p: Point, points: Point[]) => Math.min(2, ...points.map((q) => distance(p, q)));
    const between = (p: Point, q: Point) => [0.25, 0.5, 0.75].map((t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }));
    const long = holes.length === 2 && distance(holes[0]!, holes[1]!) > 1.5; // a wire, which has no holes in between
    const spots = [...at(join, join.path.filter((name) => !join.solder.includes(name))), ...holes.slice(1).flatMap((p, i) => (long ? between(holes[i]!, p) : [middle([p, holes[i]!])]))];
    const score = (p: Point) => near(p, joints) + near(p, others) + 2 * near(p, placed);
    placed.push(spots.reduce((best, p) => (score(p) > score(best) ? p : best)));
  }
  return placed;
}

/** This step's runs beneath the board, each in its own color with its number, ringed where it is soldered. */
function Joins({ joins, scene }: { joins: Join[]; scene: Scene }) {
  const spots = badges(joins, scene);
  const path = ({ placement }: Join) => `M${pinsOf(placement, scene).map((p) => `${n(p.x)} ${n(p.y)}`).join('L')}`;
  return (
    <>
      {joins.map((join) => (
        <G key={join.number}>
          <Path d={path(join)} stroke={join.color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {join.placement.part.kind === 'wire' ? (
            <Cable d={path(join)} color={join.placement.part.color} theme={scene.theme} />
          ) : (
            <Path d={path(join)} stroke="#d3d7db" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          )}
        </G>
      ))}
      {joins.map((join) => pinsOf({ ...join.placement, holes: join.solder }, scene).map((p, i) => <Circle key={`${join.number}-${i}`} cx={n(p.x)} cy={n(p.y)} r={0.85} fill="#eef0f2" stroke={join.color} strokeWidth={0.45} />))}
      {joins.map((join, i) => (
        <G key={join.number}>
          <Circle cx={n(spots[i]!.x)} cy={n(spots[i]!.y)} r={0.95} fill={join.color} stroke="#1b1c1e" strokeWidth={0.2} />
          <Label {...spots[i]!} size={1.4} width={1.5} fill="#1b1c1e">{String(join.number)}</Label>
        </G>
      ))}
    </>
  );
}

export type GuideStepProps = { guide: Guide; /** Counting from 0. */ step: number } & DrawingOptions;

/**
 * The board as it looks after a step: this step's parts solid with their holes ringed, earlier ones faded.
 * An underside step is drawn turned over, left to right, with the parts on the far side showing through faintly. Its runs are
 * numbered as in `underside`, and ringed where they are soldered.
 * Devices appear from the step that first wires them. A step that adds nothing shows the finished board.
 */
export function GuideStep({ guide, step: index, theme: chosen, scale = 10 }: GuideStepProps) {
  const theme = useTheme(chosen);
  const step = guide.steps[index];
  if (!step) throw new RangeError(`${guide.title} has no step ${index}`);
  const add = step.add ?? [];
  const earlier = guide.steps.slice(0, index).flatMap((s) => s.add ?? []);
  const board = surface(guide.board);
  const devices = guide.devices ?? [];
  const arrangement = arrange(board, guide);
  const flipped = add.length > 0 && add.every((p) => isUnder(p.part));
  const scene: Scene = { guide, board, arrangement, flipped, theme };
  const onTop = earlier.filter((p) => !isUnder(p.part));
  const beneath = earlier.filter((p) => isUnder(p.part));

  const wiredBy = (list: Placement[]) => new Set(list.flatMap((p) => p.holes).flatMap((name) => findPad(devices, name)?.device.id ?? []));
  const [known, fresh] = [wiredBy(earlier), wiredBy(add)];
  const shown = flipped ? [] : [...arrangement.spots.values()].filter(({ device }) => known.has(device.id) || fresh.has(device.id));

  // Room around the board for devices, and for labels that aren't drawn as one.
  const labels = placements(guide).flatMap((p) => p.holes).filter((name) => isOffBoard(name) && (flipped || !findPad(devices, name)?.pad));
  const margin = labels.length ? Math.max(...labels.map((l) => l.length)) * 0.85 + 2 : 0;
  const room = (down: boolean) => Math.max(margin, down ? 0 : arrangement.rise, ...shown.filter((spot) => spot.down === down).map(depth));
  const [left, right] = shown.length ? [arrangement.left, arrangement.right] : [0, board.width];
  const view = { x: left - 0.2, y: board.top - 0.2 - room(false), w: right - left + 0.4, h: board.bottom - board.top + 0.4 + room(false) + room(true) };

  return (
    <Drawing view={view} scale={scale} title={`${guide.title}, step ${index + 1}${flipped ? ', underside' : ''}: ${step.text}`}>
      <board.Drawing theme={theme} flipped={flipped} />
      {shown.map((spot) => (
        <G key={spot.device.id} opacity={add.length && !fresh.has(spot.device.id) ? 0.45 : undefined}>
          <DeviceBody device={spot.device} theme={theme} at={(p) => beside(board, spot, p)} upsideDown={!spot.down} />
        </G>
      ))}
      {flipped ? (
        <>
          <Layer list={onTop} scene={scene} opacity={0.18} />
          <Layer list={beneath} scene={scene} opacity={0.4} />
          <Dots list={onTop} scene={scene}>{(at) => <Circle {...at} r={0.5} fill="#d3d7db" stroke={theme.outline} strokeWidth={0.15} />}</Dots>
          <Joins joins={underside(guide, index)} scene={scene} />
        </>
      ) : (
        <>
          <Layer list={onTop} scene={scene} opacity={add.length ? 0.45 : undefined} />
          <Layer list={add} scene={scene} />
        </>
      )}
      {!flipped && <Dots list={add} scene={scene}>{(at) => <Circle {...at} r={1.05} fill="none" stroke={theme.accent} strokeWidth={0.4} />}</Dots>}
    </Drawing>
  );
}
