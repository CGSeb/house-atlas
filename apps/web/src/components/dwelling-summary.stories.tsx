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
    energy: {
      label: 'D',
      missing: 'Étiquette non renseignée',
      detail: 'DPE du 18/04/2023',
    },
    climate: { label: 'D', missing: 'Étiquette non renseignée' },
    figures: [
      { title: 'Logement', value: '79 m²', context: 'Maison' },
      { title: 'Construction', value: '2000', context: '2 niveaux' },
      {
        title: 'Transport le plus proche',
        value: '230 m',
        context: 'Bus · Mapad',
      },
    ],
  },
};

export default meta;

type Story = StoryObj<typeof DwellingSummary>;

export const WithAlert: Story = {};
export const WithoutAlert: Story = { args: { alerts: [] } };
export const WithoutDiagnosis: Story = {
  args: {
    alerts: [],
    energy: { label: null, missing: 'Aucun DPE publié' },
    climate: { label: null, missing: 'Aucun DPE publié' },
    figures: [
      { title: 'Logement', value: 'Surface non renseignée', missing: true },
      { title: 'Construction', value: 'Année inconnue', missing: true },
      {
        title: 'Transport le plus proche',
        value: 'Aucun arrêt Tisséo à moins de 5 km',
        missing: true,
      },
    ],
  },
};
