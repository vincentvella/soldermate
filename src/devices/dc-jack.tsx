import { Circle, Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const dcJack: DeviceDefinition = {
  pads: [{ name: '+', x: 5, y: 1.5 }, { name: '-', x: 13, y: 1.5 }],
  size: [18, 22],
  names: 7,
  ink: '#ffffff',
  about: 'Where a wall adapter plugs in, by jack or bare leads. + is usually the centre, so tell the builder to check with a meter.',
  Art: () => (
    <>
      <Path d="M5 1.5V6M13 1.5V6" stroke="#b9bcc0" strokeWidth={1.8} />
      <Rect x={0.5} y={4} width={17} height={17.5} rx={1} fill="#26282b" {...rim} />
      <Circle cx={9} cy={14.6} r={5} fill="#101113" stroke="#8b9097" strokeWidth={0.7} />
      <Circle cx={9} cy={14.6} r={1.4} fill="#d8c590" />
    </>
  ),
};
