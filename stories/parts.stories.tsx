import type { Meta, StoryObj } from '@storybook/react-vite';

import { Part, type PartProps } from '../src/index.js';

const meta: Meta<PartProps> = { title: 'Parts', component: Part, args: { scale: 12 } };
export default meta;
type Story = StoryObj<PartProps>;

export const Resistor: Story = { args: { kind: 'resistor', value: '4k7', tolerance: 5 } };
export const ResistorFiveBands: Story = { name: 'Resistor, five bands', args: { kind: 'resistor', value: '4k7', tolerance: 1 } };
export const Ceramic: Story = { args: { kind: 'ceramic', value: '100nF' } };
export const Electrolytic: Story = { args: { kind: 'electrolytic', value: '100µF 16V' } };
export const ElectrolyticLarge: Story = { name: 'Electrolytic, large', args: { kind: 'electrolytic', value: '1000µF 16V', diameter: 10, height: 16 } };
export const Led: Story = { name: 'LED', args: { kind: 'led', color: 'red' } };
export const RgbLed: Story = { name: 'RGB LED', args: { kind: 'rgb-led', common: 'cathode' } };
export const Diode: Story = { args: { kind: 'diode', name: '1N4001' } };
export const SignalDiode: Story = { name: 'Diode, signal', args: { kind: 'diode', name: '1N4148' } };
export const Transistor: Story = { name: 'Transistor (TO-92)', args: { kind: 'transistor', name: '2N3904' } };
export const PowerTransistor: Story = { name: 'Power transistor (TO-220)', args: { kind: 'power-transistor', name: 'IRF520N' } };
export const Sot23Adapter: Story = { name: 'SOT-23 adapter', args: { kind: 'sot23-adapter', name: '2N7002' } };
export const Chip: Story = { args: { kind: 'chip', name: 'NE555', pins: 8 } };
export const ChipInSocket: Story = { name: 'Chip in a socket', args: { kind: 'chip', name: '74AHCT125', pins: 14, socket: true } };
export const ScrewTerminal: Story = { args: { kind: 'connector', style: 'screw-terminal', pins: 4 } };
export const PinHeader: Story = { args: { kind: 'connector', style: 'pin-header', pins: 6 } };
export const JstXh: Story = { name: 'JST XH connector', args: { kind: 'connector', style: 'jst-xh', pins: 3 } };
export const Button: Story = { args: { kind: 'button' } };
export const SlideSwitch: Story = { args: { kind: 'slide-switch' } };
export const Trimmer: Story = { args: { kind: 'trimmer', value: '10k' } };
export const Photoresistor: Story = { args: { kind: 'photoresistor' } };
export const Thermistor: Story = { args: { kind: 'thermistor', value: '10k' } };
export const Buzzer: Story = { args: { kind: 'buzzer', type: 'active' } };
export const Polyfuse: Story = { args: { kind: 'polyfuse', value: '500mA' } };
export const Wire: Story = { args: { kind: 'wire', color: 'red' } };
export const Breakout: Story = { args: { kind: 'breakout', name: 'SSD1306 OLED', pins: ['GND', 'VCC', 'SCL', 'SDA'], size: [27, 27] } };
