import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Neighbourhood } from '@house-atlas/shared';
import { NeighbourhoodHero } from './neighbourhood-hero';

const meta: Meta<typeof NeighbourhoodHero> = {
  component: NeighbourhoodHero,
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodHero>;

const neighbourhood: Neighbourhood = {
  code: '310440107',
  name: 'Zone d’Activités Sud',
  kind: 'activity',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 395,
  energyLabels: { diagnoses: 0, counts: [] },
  constructionPeriods: { diagnoses: 0, counts: [] },
  housing: { status: 'missing' },
  heatIsland: null,
  livingStandard: {
    median: null,
    middleHalf: null,
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

export const ActivityZoneWhileItsFiguresLoad: Story = {
  args: {
    neighbourhood,
    prices: { status: 'loading' },
    rents: { status: 'loading' },
    territory: null,
  },
};

export const WithoutCommuneName: Story = {
  args: {
    neighbourhood: { ...neighbourhood, kind: 'various', communeName: null },
    prices: { status: 'error' },
    rents: { status: 'error' },
    territory: null,
  },
};
