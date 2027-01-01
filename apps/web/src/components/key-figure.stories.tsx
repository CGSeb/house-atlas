import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { KeyFigure } from './key-figure';

const meta: Meta<typeof KeyFigure> = { component: KeyFigure };

export default meta;

type Story = StoryObj<typeof KeyFigure>;

export const WithContext: Story = {
  args: {
    label: 'Prix médian d’une maison',
    value: '3 410',
    unit: '€/m²',
    context: 'sur 41 ventes en 2025',
  },
};
export const ValueOnly: Story = {
  args: { label: 'Année de construction', value: '1975' },
};
export const Missing: Story = {
  args: { label: 'Construction', value: 'Année inconnue', missing: true },
};
