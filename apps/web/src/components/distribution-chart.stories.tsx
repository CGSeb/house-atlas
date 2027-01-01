import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DistributionChart } from './distribution-chart';

const meta: Meta<typeof DistributionChart> = {
  component: DistributionChart,
  args: {
    title: 'Période de construction',
    unit: 'résidences principales construites avant 2021',
    emptyMessage: 'Aucune résidence principale construite avant 2021.',
  },
  decorators: [
    (Story) => (
      <div className="w-72 text-sm">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof DistributionChart>;

export const Periods: Story = {
  args: {
    total: 130,
    rows: [
      { label: 'Avant 1949', count: 10 },
      { label: '1949 à 1974', count: 40 },
      { label: '1975 à 2000', count: 50 },
      { label: '2001 à 2012', count: 20 },
      { label: '2013 et après', count: 10 },
    ],
  },
};

export const ColoredBars: Story = {
  args: {
    title: 'Étiquettes DPE',
    unit: 'DPE',
    total: 20,
    rows: [
      { label: 'A', count: 5, color: '#319834' },
      { label: 'D', count: 15, color: '#f1e283' },
    ],
  },
};

export const Empty: Story = {
  args: { total: 0, rows: [] },
};
