import { Circle, Rect } from '#svg';
import type { ModuleDefinition } from './define.js';

/** From KiCad's Alps RK09K footprint, seen from above with the legs at the bottom. Its legs are 2.5mm apart, close enough for the holes. */
export const rv09Potentiometer: ModuleDefinition = {
  pins: [{ name: '1', x: 0, y: 0 }, { name: '2', x: 1, y: 0 }, { name: '3', x: 2, y: 0 }],
  size: [9.8, 12],
  offset: { x: 0, y: -7 },
  fill: '#2f63bd',
  Art: () => (
    <>
      <Rect x={-6} y={-1.2} width={12} height={2.4} fill="#b9bcc0" />
      <Rect x={-4.9} y={-5} width={9.8} height={9} fill="#8b9097" />
      <Circle r={3.4} cy={-0.5} fill="#d0d3d7" />
      <Circle r={3} cy={-0.5} fill="#e6e8ea" />
      <Rect x={-0.2} y={-3.4} width={0.4} height={3} fill="#5d5853" />
    </>
  ),
  note: 'Pin 2 is the wiper. The body reaches 13mm behind the legs. Its 2 side lugs fit no holes, so tell the builder to snip or bend them flat. Only for a potentiometer with board legs; use the device for a panel one.',
};
