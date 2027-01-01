import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { EnergyLabelBar, EnergyMiniBar } from './energy-label-bar';

const energyLabels = {
  diagnoses: 512,
  counts: [
    { label: 'A' as const, count: 14 },
    { label: 'B' as const, count: 77 },
    { label: 'C' as const, count: 236 },
    { label: 'D' as const, count: 102 },
    { label: 'E' as const, count: 58 },
    { label: 'F' as const, count: 23 },
    { label: 'G' as const, count: 2 },
  ],
};

const meta: Meta<typeof EnergyLabelBar> = {
  component: EnergyLabelBar,
  args: {
    energyLabels,
    emptyMessage:
      'Aucun DPE publié dans ce quartier n’indique d’étiquette énergie.',
  },
  decorators: [
    (Story) => (
      <div className="w-90">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof EnergyLabelBar>;

export const Labels: Story = {};

export const WithoutDiagnosis: Story = {
  args: { energyLabels: { diagnoses: 0, counts: [] } },
};

export const Mini: Story = {
  render: () => (
    <p className="flex items-center gap-2">
      <EnergyMiniBar energyLabels={energyLabels} />
      Centre Ancien
    </p>
  ),
};

export const MiniWithoutDiagnosis: Story = {
  render: () => (
    <p className="flex items-center gap-2">
      <EnergyMiniBar energyLabels={{ diagnoses: 0, counts: [] }} />
      Zone d’Activités Sud
    </p>
  ),
};
