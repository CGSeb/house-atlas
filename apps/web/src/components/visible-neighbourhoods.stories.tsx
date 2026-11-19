import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { VisibleNeighbourhoods } from './visible-neighbourhoods';

const meta: Meta<typeof VisibleNeighbourhoods> = {
  component: VisibleNeighbourhoods,
  args: { onSelect: () => undefined, selectedCode: null },
  decorators: [
    (Story) => (
      <div className="relative h-96 w-64">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof VisibleNeighbourhoods>;

const balma = [
  { code: '310440101', name: 'Centre', commune: 'Balma' },
  { code: '310440103', name: 'Centre Ancien', commune: 'Balma' },
  { code: '310440104', name: 'Le Château', commune: 'Balma' },
];

export const InView: Story = {
  args: { neighbourhoods: balma },
};

export const OneSelected: Story = {
  args: { neighbourhoods: balma, selectedCode: '310440103' },
};

export const ManyInView: Story = {
  args: {
    neighbourhoods: Array.from({ length: 80 }, (_, index) => ({
      code: String(310440100 + index),
      name: `Quartier ${index + 1}`,
      commune: 'Toulouse',
    })),
  },
};
