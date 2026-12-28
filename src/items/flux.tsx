import { Path, Rect } from '#svg';
import { Label } from '../shapes.js';
import { edge } from '../theme.js';
import { type ItemDefinition } from './define.js';

/** Soldering flux paste in a syringe. */
export type Flux = { kind: 'flux' };

export const flux: ItemDefinition<Flux> = {
  describe: () => 'flux paste',
  size: () => [64, 20],
  Art: ({ theme }) => (
    <>
      <Rect y={7} width={7} height={6} rx={1} fill="#2b3f8f" {...edge(theme)} />
      <Path d="M7 8H9L12 4H46V16H12L9 12H7Z" fill="#ece3a8" {...edge(theme)} />
      <Rect x={14} y={4} width={22} height={12} fill="#2b3f8f" />
      <Rect x={36} y={4} width={6} height={12} fill="#e8d23a" />
      <Label x={25} y={10} size={6} width={19} fill="#ffffff">FLUX</Label>
      <Rect x={45} width={2.4} height={20} rx={1} fill="#d5d9dd" {...edge(theme)} />
      <Rect x={47.4} y={7.5} width={14} height={5} fill="#e4e7ea" {...edge(theme)} />
      <Rect x={61.4} y={3.5} width={2.2} height={13} rx={1} fill="#d5d9dd" {...edge(theme)} />
    </>
  ),
};
