export type Point = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };

/** Distance between breadboard holes. All drawing is in millimetres. */
export const PITCH = 2.54;

/** A number short enough for a path. */
export const n = (v: number) => String(Number(v.toFixed(2)));
export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y) / PITCH;
export const degrees = (a: Point, b: Point) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

export const middle = (points: Point[]): Point => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
});
/** Halfway between the outermost points: a module can have more pins on one side than the other. */
export const centre = (points: Point[]): Point => {
  const [xs, ys] = [points.map((p) => p.x), points.map((p) => p.y)];
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
};

export const around = ({ x, y }: Point, w: number, h = w): Box => ({ x: x - w / 2, y: y - h / 2, w, h });
/** A circle, near enough, as three boxes. */
export const disc = (at: Point, d: number): Box[] => [around(at, d, d * 0.38), around(at, d * 0.71), around(at, d * 0.38, d)];
/** A long body lying between two pins at any angle, as a row of small squares. */
export const long = (pins: Point[], length: number, width: number): Box[] => {
  const { x, y } = middle(pins);
  const angle = Math.atan2(pins[1]!.y - pins[0]!.y, pins[1]!.x - pins[0]!.x);
  return [-2, -1, 0, 1, 2].map((i) => around({ x: x + (Math.cos(angle) * i * (length - width)) / 4, y: y + (Math.sin(angle) * i * (length - width)) / 4 }, width));
};
/** Which way a straight row of pins runs, in quarter turns clockwise from left to right. */
export const quarterTurns = (pins: Point[]) => ((Math.round(degrees(pins[0]!, pins[pins.length - 1]!) / 90) % 4) + 4) % 4;
/** A box given relative to the middle of a row of pins running left to right, turned to match the real row. */
export function turnedBox(pins: Point[], box: Box): Box {
  const { x, y } = middle(pins);
  let { x: bx, y: by, w, h } = box;
  for (let i = 0; i < quarterTurns(pins); i++) [bx, by, w, h] = [-by - h, bx, h, w];
  return { x: x + bx, y: y + by, w, h };
}
/** How far two boxes overlap; negative when they don't. */
export const overlap = (a: Box, b: Box) => Math.min(a.x + a.w - b.x, b.x + b.w - a.x, a.y + a.h - b.y, b.y + b.h - a.y);
