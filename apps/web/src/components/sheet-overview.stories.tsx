import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SheetOverview } from './sheet-overview';

const meta: Meta<typeof SheetOverview> = {
  component: SheetOverview,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof SheetOverview>;

export const OnALargeScreen: Story = {};
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
