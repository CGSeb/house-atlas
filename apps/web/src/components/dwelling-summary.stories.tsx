import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DwellingSummary } from './dwelling-summary';

const meta: Meta<typeof DwellingSummary> = {
  component: DwellingSummary,
  parameters: { layout: 'padded' },
  args: {
    alerts: [
      {
        text: 'Exposition forte au retrait-gonflement des argiles à cette adresse : le sol peut bouger et fissurer les maisons.',
        href: '#risques',
        linkLabel: 'Voir les risques',
      },
    ],
  },
};
export default meta;

type Story = StoryObj<typeof DwellingSummary>;

export const WithAlert: Story = {};
export const MultipleAlerts: Story = {
  args: {
    alerts: [
      ...(meta.args?.alerts ?? []),
      {
        text: 'Étiquette énergie G : ce logement est classé passoire énergétique (étiquette F ou G).',
        href: '#energie',
        linkLabel: 'Voir l’énergie',
      },
    ],
  },
};
