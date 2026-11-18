import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { StatusIndicator } from './status-indicator';

const meta: Meta<typeof StatusIndicator> = { component: StatusIndicator };

export default meta;

type Story = StoryObj<typeof StatusIndicator>;

export const Up: Story = {
  args: { tone: 'ok', label: 'API ok · PostGIS 3.6.4' },
};
export const DatabaseDown: Story = {
  args: { tone: 'degraded', label: 'API ok · base injoignable' },
};
export const ApiDown: Story = {
  args: { tone: 'down', label: 'API injoignable' },
};
