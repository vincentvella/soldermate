import { Rect } from '#svg';
import { rim, type DeviceDefinition } from './define.js';
import { analogKeypad } from './analog-keypad.js';
import { arduinoUno } from './arduino-uno.js';
import { battery9v } from './battery-9v.js';
import { batteryHolder } from './battery-holder.js';
import { changeoverSwitch } from './changeover-switch.js';
import { dcJack } from './dc-jack.js';
import { fan } from './fan.js';
import { fuseHolder } from './fuse-holder.js';
import { kd2Button } from './kd2-button.js';
import { keypad4x4 } from './keypad-4x4.js';
import { lcd1602 } from './lcd-1602.js';
import { ledRing } from './led-ring.js';
import { addressableStrip, backupStrip, ledStrip } from './led-strip.js';
import { leverConnector } from './lever-connector.js';
import { lipoBattery } from './lipo-battery.js';
import { lipoCharger } from './lipo-charger.js';
import { litButton } from './lit-button.js';
import { panelButton } from './panel-button.js';
import { piTouchscreen } from './pi-touchscreen.js';
import { potentiometer } from './potentiometer.js';
import { prewiredLed } from './prewired-led.js';
import { raspberryPi } from './raspberry-pi.js';
import { servo } from './servo.js';
import { toggleSwitch } from './toggle-switch.js';
import { usbCable } from './usb-cable.js';
import { voltageConverter } from './voltage-converter.js';

/** Every device, by the kind a guide uses for it. */
export const DEVICES = {
  'led-ring': ledRing,
  servo,
  'toggle-switch': toggleSwitch,
  'panel-button': panelButton,
  'battery-holder': batteryHolder,
  '9v-battery': battery9v,
  'dc-jack': dcJack,
  'usb-cable': usbCable,
  'lipo-battery': lipoBattery,
  'lipo-charger': lipoCharger,
  'voltage-converter': voltageConverter,
  'fuse-holder': fuseHolder,
  'changeover-switch': changeoverSwitch,
  'lit-button': litButton,
  'kd2-button': kd2Button,
  potentiometer,
  'led-strip': ledStrip,
  'addressable-strip': addressableStrip,
  'addressable-strip-bi': backupStrip,
  'lever-connector': leverConnector,
  'prewired-led': prewiredLed,
  fan,
  'keypad-4x4': keypad4x4,
  'analog-keypad': analogKeypad,
  'lcd-1602': lcd1602,
  'arduino-uno': arduinoUno,
  'raspberry-pi': raspberryPi,
  'pi-touchscreen': piTouchscreen,
} satisfies Record<string, DeviceDefinition>;
export type DeviceKind = keyof typeof DEVICES;

/** A wire reaches a device with "@", its id and a pad: "@Ring DI". */
export type Device =
  | { id: string; kind: DeviceKind }
  /** Anything else, as a plain box with these pads. */
  | { id: string; kind: 'other'; name: string; pads: string[] };

function plainBox(pads: string[]): DeviceDefinition {
  const width = Math.max(pads.length * 7 + 4, 18);
  const first = (width - (pads.length - 1) * 7) / 2;
  return {
    pads: pads.map((name, i) => ({ name, x: first + i * 7, y: 2 })),
    size: [width, 14],
    names: 5.4,
    ink: '#ffffff',
    Art: () => <Rect width={width} height={14} rx={1} fill="#3a3d42" {...rim} />,
  };
}

export const deviceDefinition = (device: Device): DeviceDefinition => (device.kind === 'other' ? plainBox(device.pads) : DEVICES[device.kind]);
export const padNames = (device: Device) => deviceDefinition(device).pads.map((p) => p.name);

/** The device and pad an off-board label names; `pad` is null when the device has no such pad. */
export function findPad(devices: Device[], name: string): { device: Device; pad: string | null } | null {
  // The longest id wins, so "Ring B" is not taken for a pad of "Ring".
  const device = devices.filter((d) => name.startsWith(`@${d.id} `)).sort((a, b) => b.id.length - a.id.length)[0];
  if (!device) return null;
  const pad = name.slice(device.id.length + 2);
  return { device, pad: padNames(device).includes(pad) ? pad : null };
}
