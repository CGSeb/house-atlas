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
      constructionPeriods: {
        diagnoses: 481,
        counts: [
          { from: null, to: 1948, count: 5 },
          { from: 1949, to: 1974, count: 26 },
          { from: 1975, to: 2000, count: 330 },
          { from: 2001, to: 2012, count: 38 },
          { from: 2013, to: null, count: 82 },
        ],
      },
    },
  },
};

export const WithoutDiagnosis: Story = {
  args: {
    neighbourhood: {
      energyLabels: { diagnoses: 0, counts: [] },
      constructionPeriods: { diagnoses: 0, counts: [] },
    },
  },
};
