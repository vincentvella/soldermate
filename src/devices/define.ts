import type { ComponentType } from 'react';

import type { Point } from '../geometry.js';

/** Something wired to the board but not on it. To add one, write one of these and list it in `devices/index.ts`. */
export type DeviceDefinition = {
  pads: ({ name: string } & Point)[];
  /** Millimetres, but not to scale with the board. */
  size: [width: number, height: number];
  /** How far down the pad names go. */
  names: number;
  /** Color of the pad names, when they sit on the device itself. */
  ink?: string;
  /** Drawn with the pads along the top; turned over when the device sits above the board. */
  Art: ComponentType;
};

/** The thin line around a device's body: grey enough for light and dark. */
export const rim = { stroke: '#8f8880', strokeWidth: 0.2 };
