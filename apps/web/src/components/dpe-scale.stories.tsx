import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DpeScale } from './dpe-scale';

const meta: Meta<typeof DpeScale> = {
  component: DpeScale,
  decorators: [
    (Story) => (
      <div className="w-80 max-w-full">
        <Story />
      </div>
    ),
  ],
  args: {
    scale: 'energy',
    title: 'Étiquette énergie',
    label: 'D',
    missing: 'Étiquette non renseignée',
    hint: 'Logement économe en haut, énergivore en bas.',
  },
};

export default meta;

type Story = StoryObj<typeof DpeScale>;

export const Energy: Story = {};
export const Climate: Story = {
  args: {
    scale: 'climate',
    title: 'Étiquette climat',
    label: 'F',
    hint: 'Peu d’émissions en haut, beaucoup en bas.',
  },
};
export const MissingLabel: Story = { args: { label: null } };
export const InDark: Story = { globals: { theme: 'dark' } };
export const ClimateInDark: Story = { ...Climate, globals: { theme: 'dark' } };
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
export const WithApartmentCounts: Story = {
  args: {
    label: 'D',
    marker: 'cet immeuble',
    notes: [
      {
        letter: 'C',
        text: '2 appartements',
        reading: 'Étiquette énergie C : 2 appartements diagnostiqués',
      },
      {
        letter: 'D',
        text: '3 appartements',
        reading: 'Étiquette énergie D : 3 appartements diagnostiqués',
      },
      {
        letter: 'E',
        text: '1 appartement',
        reading: 'Étiquette énergie E : 1 appartement diagnostiqué',
      },
    ],
  },
};
export const ApartmentCountsWithoutLabel: Story = {
  args: { ...WithApartmentCounts.args, label: null },
};
