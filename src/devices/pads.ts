import type { DeviceDefinition } from './define.js';

/** Pads in a row along the top, `gap` apart. */
export const row = (names: string[], first: number, gap: number, y: number): DeviceDefinition['pads'] => names.map((name, i) => ({ name, x: first + i * gap, y }));
