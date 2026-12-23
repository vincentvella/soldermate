import type { ModuleDefinition } from './define.js';
import { ec11Encoder } from './ec11-encoder.js';
import { niceNano, proMicro } from './pro-micro.js';
import { rv09Potentiometer } from './rv09-potentiometer.js';
import { xiaoEsp32c6 } from './xiao-esp32c6.js';

export { fitModule } from './define.js';

/** Every module, by the name a guide uses for it. */
export const MODULES = {
  'XIAO ESP32C6': xiaoEsp32c6,
  'Pro Micro': proMicro,
  'nice!nano': niceNano,
  'EC11 encoder': ec11Encoder,
  'RV09 potentiometer': rv09Potentiometer,
} satisfies Record<string, ModuleDefinition>;
export type ModuleName = keyof typeof MODULES;
