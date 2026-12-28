import type { Meta, StoryObj } from '@storybook/react-vite';

import { GuideStep, type Board } from '../src/index.js';

const meta: Meta<typeof GuideStep> = { title: 'Boards', component: GuideStep, args: { scale: 7 } };
export default meta;

type Story = StoryObj<typeof GuideStep>;
// Each name is written out because Storybook reads it without running the file.
const empty = (board: Board) => ({ guide: { title: 'Empty board', board, steps: [{ text: '' }] }, step: 0 });

export const FullBreadboard: Story = { name: 'Breadboard, full size', args: empty({ kind: 'breadboard', size: 'full' }) };
export const HalfBreadboard: Story = { name: 'Breadboard, half size', args: empty({ kind: 'breadboard' }) };
export const MiniBreadboard: Story = { name: 'Breadboard, mini', args: empty({ kind: 'breadboard', size: 'mini' }) };
export const Perfboard1Inch: Story = { name: 'Perfboard, 1 inch', args: empty({ kind: 'perfboard', columns: 9, rows: 9 }) };
export const Perfboard4x6: Story = { name: 'Perfboard, 4×6 cm', args: empty({ kind: 'perfboard', columns: 20, rows: 14 }) };
export const PerfboardBrown: Story = { name: 'Perfboard, brown', args: empty({ kind: 'perfboard', columns: 20, rows: 14, brown: true }) };
export const Protoboard4x4Strips: Story = { name: 'Protoboard, 4x4 strips', args: empty({ kind: 'protoboard', name: '4x4 strips' }) };
export const Protoboard7x7Strips: Story = { name: 'Protoboard, 7x7 strips', args: empty({ kind: 'protoboard', name: '7x7 strips' }) };
export const ProtoboardSolderableBreadboard: Story = { name: 'Protoboard, solderable breadboard', args: empty({ kind: 'protoboard', name: 'solderable breadboard' }) };
