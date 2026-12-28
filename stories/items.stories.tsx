import type { Meta, StoryObj } from '@storybook/react-vite';

import { Item, type ItemProps } from '../src/index.js';

const meta: Meta<ItemProps> = { title: 'Items', component: Item, args: { scale: 12 } };
export default meta;
type Story = StoryObj<ItemProps>;

export const Screw: Story = { args: { kind: 'screw', diameter: 2, length: 8 } };
export const Nut: Story = { args: { kind: 'nut', diameter: 2 } };
export const Washer: Story = { args: { kind: 'washer', diameter: 2 } };
export const HeatShrink: Story = { args: { kind: 'heat-shrink', diameter: 4 } };
export const CableTie: Story = { args: { kind: 'cable-tie' } };
export const Knob: Story = { args: { kind: 'knob' } };
export const Flux: Story = { args: { kind: 'flux' } };
export const WallAdapter: Story = { args: { kind: 'wall-adapter', label: '12V' } };
export const BatterySnap: Story = { args: { kind: 'battery-snap' } };
export const BarrelCable: Story = { args: { kind: 'barrel-cable' } };
export const JumperWires: Story = { args: { kind: 'jumper-wires', ends: 'male-female' } };
export const JstHousing: Story = { args: { kind: 'jst-housing', pins: 4 } };
export const CrimpTerminal: Story = { args: { kind: 'crimp-terminal' } };
export const PlugCable: Story = { args: { kind: 'plug-cable', pins: 4, ends: ['jst', 'jst'] } };
export const Sot23: Story = { args: { kind: 'sot23', name: '2N7002' } };
export const SmdButton: Story = { args: { kind: 'smd-button' } };
export const MicroUsbSocket: Story = { args: { kind: 'micro-usb-socket' } };
export const PlugCableOneEnd: Story = { name: 'Plug cable, one end', args: { kind: 'plug-cable', pins: 2, ends: ['jst', 'bare'] } };
export const PlugCableAdapter: Story = { name: 'Plug cable, adapter', args: { kind: 'plug-cable', pins: 3, ends: ['male', 'red-housing'] } };
