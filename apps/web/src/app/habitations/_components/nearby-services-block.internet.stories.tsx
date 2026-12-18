import type { InternetAccess } from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NearbyServicesBlock } from './nearby-services-block';

const fibre: InternetAccess = {
  technology: 'fibre',
  buildingCount: 2,
  download: { min: 1000, max: null },
  operators: ['Free', 'Orange', 'SFR', 'Bouygues Telecom'],
};

const copper: InternetAccess = {
  technology: 'copper',
  buildingCount: 2,
  download: { min: 6, max: 25 },
  operators: ['Orange', 'SFR'],
};

const cable: InternetAccess = {
  technology: 'cable',
  buildingCount: 1,
  download: { min: 100, max: 1000 },
  operators: ['SFR'],
};

const fixed4g: InternetAccess = {
  technology: 'fixed4g',
  buildingCount: 2,
  download: { min: 20, max: 100 },
  operators: ['Bouygues Telecom'],
};

const satellite: InternetAccess = {
  technology: 'satellite',
  buildingCount: 2,
  download: { min: 100, max: 1000 },
  operators: [],
};

const meta: Meta<typeof NearbyServicesBlock> = {
  component: NearbyServicesBlock,
  parameters: { layout: 'padded' },
  args: {
    state: { status: 'loading' },
    source: {
      title: 'Sources',
      name: 'ARCEP, BPE (Insee), Éducation nationale, Tisséo',
      date: '18/12/2026',
      details: [
        'Ma connexion internet (ARCEP), situation au 30 septembre 2026, données récupérées le 18/12/2026',
      ],
    },
  },
};

export default meta;

type Story = StoryObj<typeof NearbyServicesBlock>;

export const FibreEverywhere: Story = {
  args: {
    internet: { buildingCount: 2, accesses: [fibre, cable, copper, fixed4g] },
  },
};

export const FibreInPart: Story = {
  args: {
    internet: {
      buildingCount: 2,
      accesses: [{ ...fibre, buildingCount: 1 }, cable, copper],
    },
  },
};

export const WithoutFibre: Story = {
  args: {
    internet: { buildingCount: 2, accesses: [copper, fixed4g, satellite] },
  },
};

export const WithoutAccess: Story = {
  args: { internet: { buildingCount: 1, accesses: [] } },
};

export const UnknownAddress: Story = { args: { internet: null } };

export const WithoutFibreInDark: Story = {
  ...WithoutFibre,
  globals: { theme: 'dark' },
};
