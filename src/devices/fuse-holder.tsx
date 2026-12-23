import { Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { row } from './pads.js';

export const fuseHolder: DeviceDefinition = {
  pads: row(['1', '2'], 5, 24, 1.4),
  size: [34, 17],
  names: 11,
  ink: '#ffffff',
  about: 'A 5 x 20mm glass fuse in a holder with two leads, either way round. It goes first in the supply\'s + wire. Say what current fuse to fit: a little above what the circuit draws, and below what its thinnest wire can carry.',
  Art: () => (
    <>
      <Path d="M5 1.4V8M29 1.4V8" stroke="#c43d32" strokeWidth={1.3} />
      <Rect x={1} y={6.5} width={32} height={9} rx={2} fill="#26282b" {...rim} />
      <Rect x={8} y={9} width={18} height={4} rx={0.8} fill="#dfe6ea" />
      <Rect x={8} y={9} width={3.4} height={4} rx={0.4} fill="#b9bcc0" />
      <Rect x={22.6} y={9} width={3.4} height={4} rx={0.4} fill="#b9bcc0" />
      <Path d="M11.4 11H22.6" stroke="#6b645c" strokeWidth={0.3} />
    </>
  ),
};
