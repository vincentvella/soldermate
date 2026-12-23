import { Circle, Rect } from '#svg';
import type { ModuleDefinition } from './define.js';

/**
 * From KiCad's Alps EC11E footprint: the switch pins are really 14.5mm away, not 15.24, so they lean in slightly, and the
 * two mounting lugs (drawn at the sides) line up with no holes.
 */
export const ec11Encoder: ModuleDefinition = {
  pins: [{ name: 'A', x: 0, y: 0 }, { name: 'C', x: 0, y: 1 }, { name: 'B', x: 0, y: 2 }, { name: 'SW1', x: 6, y: 2 }, { name: 'SW2', x: 6, y: 0 }],
  size: [16.5, 11.8],
  fill: '#5a6069',
  Art: () => (
    <>
      <Rect x={-1.4} y={-6.8} width={2.8} height={13.6} fill="#b9bcc0" />
      <Rect x={-4.2} y={-5.9} width={8.4} height={11.8} fill="#8b9097" />
      <Circle r={3.5} fill="#d0d3d7" />
      <Circle r={3} fill="#e6e8ea" />
      <Rect x={-3} y={1.4} width={6} height={0.4} fill="#8b9097" />
    </>
  ),
  note: 'Its 2 side lugs fit no holes, so tell the builder to snip or bend them flat, and that its switch pins need easing 0.7mm outward.',
};
