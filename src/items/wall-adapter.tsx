import { Path, Rect } from '#svg';
import { Label } from '../shapes.js';
import { edge } from '../theme.js';
import { BLACK, STEEL, type ItemDefinition } from './define.js';

/** A plug-in power supply on a barrel plug. */
export type WallAdapter = { kind: 'wall-adapter'; /** Printed on it: "12V". */ label: string };

export const wallAdapter: ItemDefinition<WallAdapter> = {
  describe: ({ label }) => `${label} wall adapter`,
  size: () => [84, 46],
  Art: ({ item, theme }) => (
    <>
      <Path d="M0 14.5H9M0 27.5H9" stroke={STEEL} strokeWidth={2.4} />
      <Path d="M50 21H58C76 21 78 41 64 41H56" stroke={theme.outline} strokeWidth={3} fill="none" />
      <Path d="M50 21H58C76 21 78 41 64 41H56" stroke={BLACK} strokeWidth={2.4} fill="none" />
      <Rect x={8} y={4} width={42} height={34} rx={3} fill={BLACK} {...edge(theme)} />
      <Rect x={49} y={18.5} width={6} height={5} rx={1} fill="#3a3d42" {...edge(theme)} />
      <Rect x={16} y={11} width={27} height={20} rx={1} fill="#e4e1d8" />
      <Label x={29.5} y={21} size={10} width={24} fill={BLACK}>{item.label}</Label>
      <Rect x={45} y={38} width={12} height={6} rx={1.2} fill="#3a3d42" {...edge(theme)} />
      <Rect x={36} y={38.8} width={9} height={4.4} fill={STEEL} {...edge(theme)} />
    </>
  ),
};
