import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Breadcrumb } from './breadcrumb';

const meta: Meta<typeof Breadcrumb> = {
  component: Breadcrumb,
  parameters: { layout: 'padded' },
  args: {
    items: [
      { key: 'commune', content: 'Balma' },
      { key: 'neighbourhood', content: 'La Plaine', current: true },
    ],
  },
};

export default meta;

type Story = StoryObj<typeof Breadcrumb>;

export const CurrentPage: Story = {};
export const CommuneOnly: Story = {
  args: { items: [{ key: 'commune', content: 'Balma' }] },
};
