import type { ReactNode } from 'react';

import { Circle, G, Text } from '#svg';
import { surface, type Surface } from '../boards/index.js';
import { deviceDefinition, findPad } from '../devices/index.js';
import { n, type Point } from '../geometry.js';
import { arrange, beside, depth, leavesDown, wirePath, type Arrangement, type Spot } from '../guide/arrange.js';
import { isOffBoard, isUnder, placements, type Guide, type Placement } from '../guide/model.js';
import { definition, describe, pinNames } from '../parts/index.js';
import { Cable, Label, Pad } from '../shapes.js';
import { themes, type Theme } from '../theme.js';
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
  const View = scene.guide.board?.kind === 'perfboard' ? Above : Front;
  return <View part={part} pins={pins} theme={scene.theme} />;
}

function Layer({ list, scene, opacity }: { list: Placement[]; scene: Scene; opacity?: number }) {
  return <G opacity={opacity}>{list.map((placement, i) => <Placed key={i} placement={placement} scene={scene} />)}</G>;
}

function Dots({ list, scene, children }: { list: Placement[]; scene: Scene; children: (at: { cx: string; cy: string }) => ReactNode }) {
  return list.flatMap((p) => pinsOf(p, scene)).map((p, i) => <G key={i}>{children({ cx: n(p.x), cy: n(p.y) })}</G>);
}

function DeviceBeside({ spot, board, theme, opacity }: { spot: Spot; board: Surface; theme: Theme; opacity?: number }) {
  const { device, down } = spot;
  const { pads, size, names, ink = theme.text, Art } = deviceDefinition(device);
  const origin = beside(board, spot, { x: 0, y: 0 });
  return (
    <G opacity={opacity}>
      <G transform={`translate(${n(origin.x)} ${n(origin.y)})${down ? '' : ' scale(1 -1)'}`}><Art /></G>
      {pads.map((pad) => (
        <G key={pad.name}>
          <Pad at={beside(board, spot, pad)} r={1.1} />
          <Label {...beside(board, spot, { x: pad.x, y: names })} size={2} width={5.6} fill={ink}>{pad.name}</Label>
        </G>
      ))}
      <Label {...beside(board, spot, { x: size[0] / 2, y: size[1] + 2.2 })} size={2.4} width={size[0] + 4} fill={theme.text}>{device.kind === 'other' ? device.name : device.id}</Label>
    </G>
  );
}

export type GuideStepProps = { guide: Guide; /** Counting from 0. */ step: number } & DrawingOptions;

/**
 * The board as it looks after a step: this step's parts solid with their holes ringed, earlier ones faded.
 * An underside step is drawn turned over, left to right, with the parts on the far side showing through faintly.
 * Devices appear from the step that first wires them. A step that adds nothing shows the finished board.
 */
export function GuideStep({ guide, step: index, theme = themes.auto, scale = 10 }: GuideStepProps) {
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
  const room = (down: boolean) => Math.max(margin, ...shown.filter((spot) => spot.down === down).map(depth));
  const [left, right] = shown.length ? [arrangement.left, arrangement.right] : [0, board.width];
  const view = { x: left - 0.2, y: board.top - 0.2 - room(false), w: right - left + 0.4, h: board.bottom - board.top + 0.4 + room(false) + room(true) };

  return (
    <Drawing view={view} scale={scale} title={`${guide.title}, step ${index + 1}${flipped ? ', underside' : ''}: ${step.text}`}>
      <board.Drawing theme={theme} flipped={flipped} />
      {shown.map((spot) => <DeviceBeside key={spot.device.id} spot={spot} board={board} theme={theme} opacity={add.length && !fresh.has(spot.device.id) ? 0.45 : undefined} />)}
      {flipped ? (
        <>
          <Layer list={onTop} scene={scene} opacity={0.3} />
          <Layer list={beneath} scene={scene} opacity={0.6} />
          <Layer list={add} scene={scene} />
          <Dots list={onTop} scene={scene}>{(at) => <Circle {...at} r={0.8} fill="#d3d7db" stroke={theme.outline} strokeWidth={0.15} />}</Dots>
        </>
      ) : (
        <>
          <Layer list={onTop} scene={scene} opacity={add.length ? 0.45 : undefined} />
          <Layer list={add} scene={scene} />
        </>
      )}
      <Dots list={add} scene={scene}>{(at) => <Circle {...at} r={1.05} fill="none" stroke={theme.accent} strokeWidth={0.4} />}</Dots>
    </Drawing>
  );
}
