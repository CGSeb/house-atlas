import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Neighbourhood, NeighbourhoodPrices } from '@house-atlas/shared';
import { CentreNeighbourhood } from './centre-neighbourhood';

const centreAncien: Neighbourhood = {
  code: '310440103',
  name: 'Centre Ancien',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: {
    diagnoses: 512,
    counts: [
      { label: 'A', count: 14 },
      { label: 'B', count: 77 },
      { label: 'C', count: 236 },
      { label: 'D', count: 102 },
      { label: 'E', count: 58 },
      { label: 'F', count: 23 },
      { label: 'G', count: 2 },
    ],
  },
  constructionPeriods: { diagnoses: 0, counts: [] },
  housing: { status: 'missing' },
  heatIsland: null,
  livingStandard: {
    median: 27270,
    middleHalf: { from: 20160, to: 36420 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

const prices: NeighbourhoodPrices = {
  code: '310440103',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 4230, sales: 82 },
      years: [],
    },
    {
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3250, sales: 63 },
      years: [],
    },
  ],
};

const meta: Meta<typeof CentreNeighbourhood> = {
  component: CentreNeighbourhood,
  args: {
    centre: { code: '310440103', name: 'Centre Ancien', commune: 'Balma' },
    summary: { status: 'ready', data: { neighbourhood: centreAncien, prices } },
  },
  decorators: [
    (Story) => (
      <div className="w-100 bg-surface-raised">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof CentreNeighbourhood>;

export const AtTheCentre: Story = {};

export const WithBuildingsToBrowse: Story = {
  args: { onBrowseBuildings: () => undefined },
};

export const OutsideThePilotTerritory: Story = {
  args: { centre: null, summary: { status: 'loading' } },
};

export const Loading: Story = { args: { summary: { status: 'loading' } } };

export const ApiDown: Story = { args: { summary: { status: 'error' } } };

export const MapLoading: Story = {
  args: { centre: undefined, summary: { status: 'loading' } },
};
