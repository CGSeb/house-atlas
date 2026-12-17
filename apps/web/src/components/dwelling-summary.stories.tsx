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
export const OfAnApartmentBuilding: Story = {
  args: {
    alerts: [
      {
        text: '1 appartement sur 6 diagnostiqués est classé passoire énergétique (étiquette F ou G).',
        href: '#energie',
        linkLabel: 'Voir l’énergie',
      },
    ],
    energy: {
      label: null,
      missing: 'Étiquette non renseignée',
      detail: '6 appartements diagnostiqués · 1 sans étiquette',
      distribution: {
        counts: [
          { letter: 'C', count: 2 },
          { letter: 'D', count: 2 },
          { letter: 'F', count: 1 },
        ],
        name: 'Étiquettes énergie des appartements diagnostiqués : 2 C, 2 D, 1 F',
      },
    },
    climate: {
      label: null,
      missing: 'Étiquette non renseignée',
      distribution: {
        counts: [
          { letter: 'B', count: 1 },
          { letter: 'C', count: 3 },
          { letter: 'D', count: 1 },
          { letter: 'G', count: 1 },
        ],
        name: 'Étiquettes climat des appartements diagnostiqués : 1 B, 3 C, 1 D, 1 G',
      },
    },
    figures: [
      {
        title: 'Logements',
        value: '62 à 223 m²',
        context: '6 appartements diagnostiqués',
      },
      { title: 'Construction', value: '1750', context: '5 niveaux' },
      {
        title: 'Transport le plus proche',
        value: '120 m',
        context: 'Métro · Capitole',
      },
    ],
  },
};
export const OfAnApartmentBuildingInDark: Story = {
  ...OfAnApartmentBuilding,
  globals: { theme: 'dark' },
};
