import { useTheme } from '#svg';
import { itemDefinition, type Item as ItemData } from '../items/index.js';
import { Drawing, type DrawingOptions } from './drawing.js';

export type ItemProps = ItemData & DrawingOptions;

/** Something from the bench that isn't placed in a guide: `<Item kind="screw" diameter={2} length={8} />`. */
export function Item({ theme, scale = 6, ...item }: ItemProps) {
  const { size, describe, Art } = itemDefinition(item);
  const [w, h] = size(item);
  const edge = Math.max(w, h) * 0.02; // room for the outline, on a 3mm chip and an 84mm supply alike
  return (
    <Drawing view={{ x: -edge, y: -edge, w: w + edge * 2, h: h + edge * 2 }} scale={scale} title={describe(item)}>
      <Art item={item} theme={useTheme(theme)} />
    </Drawing>
  );
}
