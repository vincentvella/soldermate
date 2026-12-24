import { useTheme } from '#svg';
import { definition, type Part as PartData } from '../parts/index.js';
import { Drawing, type DrawingOptions } from './drawing.js';

export type PartProps = PartData & DrawingOptions;

/** One part on its own, to scale with every other part at the same `scale`: `<Part kind="resistor" value="4k7" />`. */
export function Part({ theme, scale = 6, ...part }: PartProps) {
  const { loose, describe, Front } = definition(part);
  const { pins, view } = loose(part);
  return (
    <Drawing view={view} scale={scale} title={describe(part)}>
      <Front part={part} pins={pins} theme={useTheme(theme)} />
    </Drawing>
  );
}
