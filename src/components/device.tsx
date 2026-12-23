import { G } from '#svg';
import { deviceDefinition, type Device as DeviceData } from '../devices/index.js';
import { n, type Point } from '../geometry.js';
import { Label, Pad } from '../shapes.js';
import { themes, type Theme } from '../theme.js';
import { Drawing, type DrawingOptions } from './drawing.js';

type BodyProps = { device: DeviceData; theme: Theme; /** Where a point on the device goes in the drawing. */ at: (p: Point) => Point; upsideDown?: boolean };

/** A device with its pads and names. Upside down turns the device half round but keeps its text upright. */
export function DeviceBody({ device, theme, at, upsideDown }: BodyProps) {
  const { pads, size, names, ink = theme.text, sideways, Art } = deviceDefinition(device);
  const origin = at({ x: 0, y: 0 });
  return (
    <>
      <G transform={`translate(${n(origin.x)} ${n(origin.y)})${upsideDown ? ' rotate(180)' : ''}`}><Art /></G>
      {pads.map((pad) => (
        <G key={pad.name}>
          <Pad at={at(pad)} r={sideways ? 0.8 : 1.1} />
          {/* Names go inwards from whichever long edge the pad is on. */}
          <Label {...at({ x: pad.x, y: pad.y > size[1] / 2 ? size[1] - names - 2 : names + (sideways ? 2 : 0) + (pad.drop ?? 0) })} size={sideways ? 1.7 : 2} width={sideways ? 5 : 5.6} fill={ink} turn={sideways ? -90 : undefined}>{pad.name}</Label>
        </G>
      ))}
      <Label {...at({ x: size[0] / 2, y: size[1] + 2.2 })} size={2.4} width={size[0] + 4} fill={theme.text}>{device.kind === 'other' ? device.name : device.id}</Label>
    </>
  );
}

export type DeviceProps = { device: DeviceData } & DrawingOptions;

/** Something that is wired to a board, on its own. */
export function Device({ device, theme = themes.auto, scale = 4 }: DeviceProps) {
  const [w, h] = deviceDefinition(device).size;
  return (
    <Drawing view={{ x: -7, y: -0.5, w: w + 14, h: h + 5 }} scale={scale} title={device.kind === 'other' ? device.name : device.id}>
      <DeviceBody device={device} theme={theme} at={(p) => p} />
    </Drawing>
  );
}
