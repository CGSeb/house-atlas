import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { VisibleCommunes } from './visible-communes';

const meta: Meta<typeof VisibleCommunes> = {
  component: VisibleCommunes,
  args: {
    onSelect: () => undefined,
    selectedCode: null,
    communes: [
      { code: '31044', name: 'Balma' },
      { code: '31411', name: 'Pechbusque' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-100 bg-surface-raised">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof VisibleCommunes>;

export const InView: Story = {};

export const OneSelected: Story = { args: { selectedCode: '31411' } };
