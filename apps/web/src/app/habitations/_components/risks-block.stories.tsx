import type { AddressRisks, AddressSuggestion } from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RisksBlock } from './risks-block';

const ADDRESS: AddressSuggestion = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49534,
  latitude: 43.61425,
};

const SOURCE = {
  title: 'Source' as const,
  name: 'Géorisques',
  date: '20/11/2026',
  details: [
    'Géorisques (BRGM, ministère de la Transition écologique), données récupérées le 20/11/2026',
  ],
};

const BALMA: AddressRisks = {
  communeCode: '31044',
  clayExposure: 'high',
  seismicZone: 1,
  radonClass: 2,
  noiseExposure: { road: { low: 65, high: 70 }, rail: { low: 75, high: null } },
  naturalRisks: [
    {
      code: '11',
      label: 'Inondation',
      subtypes: [
        'Par une crue à débordement lent de cours d’eau',
        'Par remontées de nappes naturelles',
      ],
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
    {
      name: 'PPR Sécheresse',
      risks: ['Mouvement de terrain', 'Inondation'],
      state: 'inForce',
      approvedOn: null,
    },
    {
      name: 'PPRT Dépôt',
      risks: [],
      state: 'inPreparation',
      approvedOn: null,
    },
  ],
  disasters: [
    { label: 'Sécheresse', orders: 13, latestPublishedOn: '2023-06-10' },
    { label: 'Tempête', orders: 1, latestPublishedOn: '1982-12-02' },
  ],
};

const NOTHING: AddressRisks = {
  communeCode: '31411',
  clayExposure: null,
  seismicZone: null,
  radonClass: null,
  noiseExposure: { road: null, rail: null },
  naturalRisks: [],
  technologicalRisks: [],
  preventionPlans: [],
  disasters: [],
};

const meta: Meta<typeof RisksBlock> = {
  component: RisksBlock,
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'wide', isRotated: false } },
  args: {
    address: ADDRESS,
    source: SOURCE,
    building: 'house',
    irisName: null,
  },
};

export default meta;

type Story = StoryObj<typeof RisksBlock>;

const PHONE = { viewport: { value: 'phone', isRotated: false } };
const phone = (story: Story): Story => ({ ...story, globals: PHONE });

const MANY: AddressRisks = {
  ...BALMA,
  naturalRisks: [
    {
      code: '11',
      label: 'Transport de marchandises dangereuses',
      subtypes: ['Par accident de la route'],
    },
    { code: '12', label: 'Mouvement de terrain', subtypes: [] },
    { code: '32', label: 'Inondations de terrains miniers', subtypes: [] },
    { code: '13', label: 'Rupture de barrage', subtypes: [] },
    { code: '15', label: 'Cavités', subtypes: [] },
  ],
  technologicalRisks: [],
};

const UNKNOWN: AddressRisks = {
  ...NOTHING,
  clayExposure: null,
  seismicZone: null,
  radonClass: null,
};

const DENSE: AddressRisks = {
  communeCode: '31044',
  clayExposure: 'high',
  seismicZone: 1,
  radonClass: 2,
  noiseExposure: { road: { low: 65, high: 70 }, rail: { low: 75, high: null } },
  naturalRisks: [
    {
      code: '11',
      label: 'Inondation',
      subtypes: ['Par une crue à débordement lent de cours d’eau'],
    },
    { code: '12', label: 'Mouvement de terrain', subtypes: [] },
    { code: '31', label: 'Risque industriel', subtypes: [] },
  ],
  technologicalRisks: [
    { code: '23', label: 'Rupture de barrage', subtypes: [] },
  ],
  preventionPlans: BALMA.preventionPlans,
  disasters: BALMA.disasters,
};

export const Mockup: Story = {
  args: { state: { status: 'ready', risks: BALMA } },
};
export const MockupPhone: Story = phone(Mockup);

export const WithoutListedRisk: Story = {
  args: { state: { status: 'ready', risks: NOTHING } },
};
export const WithoutListedRiskPhone: Story = phone(WithoutListedRisk);

export const ManyRisks: Story = {
  args: { state: { status: 'ready', risks: MANY } },
};
export const ManyRisksPhone: Story = phone(ManyRisks);

export const DenseRisks: Story = {
  args: { state: { status: 'ready', risks: DENSE } },
};
export const DenseRisksPhone: Story = phone(DenseRisks);

export const Unknown: Story = {
  args: { state: { status: 'ready', risks: UNKNOWN } },
};

export const Loading: Story = { args: { state: { status: 'loading' } } };

export const Failed: Story = { args: { state: { status: 'error' } } };
