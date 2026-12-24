import type { ReactNode } from 'react';

import { Svg } from '#svg';
import { n, type Box } from '../geometry.js';
import type { Theme } from '../theme.js';

export type DrawingOptions = { /** Follows the page's or phone's color scheme when left out. */ theme?: Theme; /** Pixels per millimetre. */ scale?: number };

export function Drawing({ view, scale, title, children }: { view: Box; scale: number; title: string; children: ReactNode }) {
  return (
    <Svg xmlns="http://www.w3.org/2000/svg" viewBox={[view.x, view.y, view.w, view.h].map(n).join(' ')} width={n(view.w * scale)} height={n(view.h * scale)} role="img" aria-label={title}>
      {children}
    </Svg>
  );
}
