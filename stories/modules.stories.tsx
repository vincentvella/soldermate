import type { Meta, StoryObj } from '@storybook/react-vite';

import { Part, type ModuleName } from '../src/index.js';

const meta: Meta<typeof Part> = { title: 'Modules', component: Part, args: { scale: 10 } };
export default meta;

type Story = StoryObj<typeof Part>;
// Each name is written out because Storybook reads it without running the file.
const board = (name: ModuleName) => ({ kind: 'module' as const, name });

export const XIAOESP32C6: Story = { name: 'XIAO ESP32C6', args: board('XIAO ESP32C6') };
export const XIAOESP32C3: Story = { name: 'XIAO ESP32C3', args: board('XIAO ESP32C3') };
export const XIAOESP32S3: Story = { name: 'XIAO ESP32S3', args: board('XIAO ESP32S3') };
export const XIAORP2040: Story = { name: 'XIAO RP2040', args: board('XIAO RP2040') };
export const XIAORP2350: Story = { name: 'XIAO RP2350', args: board('XIAO RP2350') };
export const XIAOSAMD21: Story = { name: 'XIAO SAMD21', args: board('XIAO SAMD21') };
export const XIAONRF52840: Story = { name: 'XIAO nRF52840', args: board('XIAO nRF52840') };
export const RaspberryPiPico: Story = { name: 'Raspberry Pi Pico', args: board('Raspberry Pi Pico') };
export const ArduinoNano: Story = { name: 'Arduino Nano', args: board('Arduino Nano') };
export const ESP32DevKitC: Story = { name: 'ESP32 DevKitC', args: board('ESP32 DevKitC') };
export const ProMicro: Story = { name: 'Pro Micro', args: board('Pro Micro') };
export const EliteC: Story = { name: 'Elite-C', args: board('Elite-C') };
export const NiceNano: Story = { name: 'nice!nano', args: board('nice!nano') };
export const EC11Encoder: Story = { name: 'EC11 encoder', args: board('EC11 encoder') };
export const RV09Potentiometer: Story = { name: 'RV09 potentiometer', args: board('RV09 potentiometer') };
