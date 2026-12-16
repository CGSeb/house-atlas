import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TransitLines } from './transit-lines';

const meta: Meta<typeof TransitLines> = {
  component: TransitLines,
  args: {
    lines: [
      { mode: 'metro', name: 'A' },
      { mode: 'tram', name: 'T1' },
      { mode: 'cableCar', name: 'TELEO' },
      { mode: 'bus', name: '72' },
    ],
  },
};

export default meta;

type Story = StoryObj<typeof TransitLines>;

export const EveryMode: Story = {};
export const InDark: Story = { globals: { theme: 'dark' } };
