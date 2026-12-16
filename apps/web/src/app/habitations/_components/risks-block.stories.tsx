import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RisksBlock } from './risks-block';

const meta: Meta<typeof RisksBlock> = {
  component: RisksBlock,
  parameters: { layout: 'padded' },
  args: {
    address: {
      id: '31044_0329_00018',
      label: '18 Rue Floréal, 31130 Balma',
      rnbId: '1K3ZEF251TEQ',
      longitude: 1.49562,
      latitude: 43.61436,
    },
    source: {
      title: 'Source',
      name: 'Géorisques',
      date: '18/11/2026',
      details: ['Géorisques (BRGM), données récupérées le 18/11/2026'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof RisksBlock>;

export const HighClayExposure: Story = {
  args: {
    state: {
      status: 'ready',
      risks: {
        communeCode: '31044',
        clayExposure: 'high',
        seismicZone: 1,
        radonClass: 1,
        naturalRisks: [
          {
            code: '11',
            label: 'Inondation',
            subtypes: ['Par une crue à débordement lent de cours d’eau'],
          },
          { code: '12', label: 'Mouvement de terrain', subtypes: [] },
        ],
        technologicalRisks: [
          { code: '23', label: 'Rupture de barrage', subtypes: [] },
        ],
        preventionPlans: [
          {
            name: 'PPR Hers-Mort aval',
            risks: ['Inondation'],
            state: 'inForce',
            approvedOn: '2007-11-09',
          },
        ],
        disasters: [
          { label: 'Sécheresse', orders: 13, latestPublishedOn: '2023-06-10' },
        ],
      },
    },
  },
};

export const LowExposureNothingListed: Story = {
  args: {
    state: {
      status: 'ready',
      risks: {
        communeCode: '31411',
        clayExposure: 'low',
        seismicZone: 1,
        radonClass: 1,
        naturalRisks: [],
        technologicalRisks: [],
        preventionPlans: [],
        disasters: [],
      },
    },
  },
};

export const UnknownExposure: Story = {
  args: {
    state: {
      status: 'ready',
      risks: {
        communeCode: '31411',
        clayExposure: null,
        seismicZone: null,
        radonClass: null,
        naturalRisks: [],
        technologicalRisks: [],
        preventionPlans: [],
        disasters: [],
      },
    },
  },
};

export const Loading: Story = { args: { state: { status: 'loading' } } };

export const Failed: Story = { args: { state: { status: 'error' } } };

export const InDark: Story = {
  ...HighClayExposure,
  globals: { theme: 'dark' },
};

export const OnAPhone: Story = {
  ...HighClayExposure,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
