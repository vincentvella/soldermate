import { themes, type Theme } from './theme.js';

// The SVG elements every drawing is made of, and its theme. React Native gets svg.native.ts instead (see "imports" in package.json).
export const Svg = 'svg';
export const G = 'g';
export const Path = 'path';
export const Rect = 'rect';
export const Circle = 'circle';
export const Text = 'text';
/** `auto` is left as it is: the browser picks its colours. */
export const useTheme = (theme: Theme = themes.auto) => theme;
