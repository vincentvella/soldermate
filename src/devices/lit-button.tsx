import { Circle, Path, Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';

export const litButton: DeviceDefinition = {
  pads: [{ name: 'NO', x: 4, y: 1.5 }, { name: 'C', x: 9.5, y: 1.5 }, { name: 'NC', x: 15, y: 1.5 }, { name: 'LED+', x: 20.5, y: 1.5 }, { name: 'LED-', x: 26, y: 1.5 }],
  size: [30, 34],
  names: 7,
  ink: '#ffffff',
  about: 'A metal pushbutton with a lit ring and 5 terminals. Pressing joins C to NO. Go by the names on its base, and check the voltage its light needs.',
  Art: () => (
    <>
      <Path d="M4 1.5V6M9.5 1.5V6M15 1.5V6M20.5 1.5V6M26 1.5V6" stroke="#b9bcc0" strokeWidth={1.8} />
      <Rect x={0.5} y={4} width={29} height={7} rx={0.6} fill="#26282b" {...rim} />
      <Circle cx={15} cy={22.5} r={11} fill="#a9adb3" {...rim} />
      <Circle cx={15} cy={22.5} r={7.4} fill="none" stroke="#6fb4ff" strokeWidth={1.4} />
      <Circle cx={15} cy={22.5} r={6} fill="#c9cdd2" />
    </>
  ),
};
