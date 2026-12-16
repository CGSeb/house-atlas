import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { EnergyLabelBadge } from './energy-label-badge';

const meta: Meta<typeof EnergyLabelBadge> = { component: EnergyLabelBadge };

export default meta;

type Story = StoryObj<typeof EnergyLabelBadge>;

export const Efficient: Story = { args: { label: 'A' } };
export const Average: Story = { args: { label: 'D' } };
export const Poor: Story = { args: { label: 'G' } };
export const NoDiagnosis: Story = { args: { label: null } };
export const ClimateLight: Story = { args: { label: 'B', scale: 'climate' } };
export const ClimateDark: Story = { args: { label: 'G', scale: 'climate' } };
export const MissingValue: Story = {
  args: { label: null, missing: 'Non renseignée' },
};
export const Large: Story = { args: { label: 'D', size: 'large' } };
