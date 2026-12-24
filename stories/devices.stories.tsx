import type { Meta, StoryObj } from '@storybook/react-vite';

import { Device, type DeviceKind } from '../src/index.js';

const meta: Meta<typeof Device> = { title: 'Devices', component: Device, args: { scale: 6 } };
export default meta;

type Story = StoryObj<typeof Device>;
// Each name is written out because Storybook reads it without running the file.
const device = (kind: DeviceKind) => ({ device: { id: kind, kind } });

export const LedRing: Story = { name: 'led-ring', args: device('led-ring') };
export const Servo: Story = { name: 'servo', args: device('servo') };
export const ToggleSwitch: Story = { name: 'toggle-switch', args: device('toggle-switch') };
export const PanelButton: Story = { name: 'panel-button', args: device('panel-button') };
export const BatteryHolder: Story = { name: 'battery-holder', args: device('battery-holder') };
export const Battery9V: Story = { name: '9v-battery', args: device('9v-battery') };
export const DcJack: Story = { name: 'dc-jack', args: device('dc-jack') };
export const UsbCable: Story = { name: 'usb-cable', args: device('usb-cable') };
export const LipoBattery: Story = { name: 'lipo-battery', args: device('lipo-battery') };
export const LipoCharger: Story = { name: 'lipo-charger', args: device('lipo-charger') };
export const VoltageConverter: Story = { name: 'voltage-converter', args: device('voltage-converter') };
export const FuseHolder: Story = { name: 'fuse-holder', args: device('fuse-holder') };
export const ChangeoverSwitch: Story = { name: 'changeover-switch', args: device('changeover-switch') };
export const LitButton: Story = { name: 'lit-button', args: device('lit-button') };
export const Kd2Button: Story = { name: 'kd2-button', args: device('kd2-button') };
export const Potentiometer: Story = { name: 'potentiometer', args: device('potentiometer') };
export const LedStrip: Story = { name: 'led-strip', args: device('led-strip') };
export const AddressableStrip: Story = { name: 'addressable-strip', args: device('addressable-strip') };
export const AddressableStripBi: Story = { name: 'addressable-strip-bi', args: device('addressable-strip-bi') };
export const LeverConnector: Story = { name: 'lever-connector', args: device('lever-connector') };
export const PrewiredLed: Story = { name: 'prewired-led', args: device('prewired-led') };
export const Fan: Story = { name: 'fan', args: device('fan') };
export const Keypad4x4: Story = { name: 'keypad-4x4', args: device('keypad-4x4') };
export const AnalogKeypad: Story = { name: 'analog-keypad', args: device('analog-keypad') };
export const Lcd1602: Story = { name: 'lcd-1602', args: device('lcd-1602') };
export const ArduinoUno: Story = { name: 'arduino-uno', args: device('arduino-uno') };
export const RaspberryPi: Story = { name: 'raspberry-pi', args: device('raspberry-pi') };
export const PiTouchscreen: Story = { name: 'pi-touchscreen', args: device('pi-touchscreen') };

/** Anything soldermate has no drawing for: a plain box with the pads you name. */
export const Other: Story = { name: 'other', args: { device: { id: 'Pump', kind: 'other', name: 'Water pump', pads: ['+', '-'] } } };
