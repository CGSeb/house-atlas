import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NeighbourhoodEnergy } from './neighbourhood-energy';

const meta: Meta<typeof NeighbourhoodEnergy> = {
  component: NeighbourhoodEnergy,
  decorators: [
    (Story) => (
      <div className="w-120 max-w-full">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodEnergy>;

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

export const WithItsDiagnoses: Story = {
  args: {
    neighbourhood: {
      energyLabels: {
        diagnoses: 756,
        counts: [14, 57, 458, 192, 27, 8, 0].map((count, index) => ({
          label: LABELS[index] ?? 'A',
          count,
        })),
      },
    },
  },
};

export const WithoutDiagnosis: Story = {
  args: {
    neighbourhood: {
      energyLabels: { diagnoses: 0, counts: [] },
    },
  },
};
