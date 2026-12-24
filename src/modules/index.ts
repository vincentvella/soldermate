import { arduinoNano } from './arduino-nano.js';
import type { ModuleDefinition } from './define.js';
import { ec11Encoder } from './ec11-encoder.js';
import { esp32DevKitC } from './esp32-devkitc.js';
import { pico } from './pico.js';
import { eliteC, niceNano, proMicro } from './pro-micro.js';
import { rv09Potentiometer } from './rv09-potentiometer.js';
import { xiao, xiaoEsp32c6 } from './xiao-esp32c6.js';

export { fitModule } from './define.js';

/** Every module, by the name a guide uses for it. */
export const MODULES = {
  'XIAO ESP32C6': xiaoEsp32c6,
  'XIAO ESP32C3': xiao,
  'XIAO ESP32S3': xiao,
  'XIAO RP2040': xiao,
  'XIAO RP2350': xiao,
  'XIAO SAMD21': xiao,
  'XIAO nRF52840': xiao,
  'Raspberry Pi Pico': pico,
  'Arduino Nano': arduinoNano,
  'ESP32 DevKitC': esp32DevKitC,
  'Pro Micro': proMicro,
  'Elite-C': eliteC,
  'nice!nano': niceNano,
  'EC11 encoder': ec11Encoder,
  'RV09 potentiometer': rv09Potentiometer,
} satisfies Record<string, ModuleDefinition>;
export type ModuleName = keyof typeof MODULES;
