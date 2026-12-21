import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Neighbourhood } from '@house-atlas/shared';
import { NeighbourhoodPanel } from './neighbourhood-panel';

const meta: Meta<typeof NeighbourhoodPanel> = {
  component: NeighbourhoodPanel,
  args: {
    onClose: () => undefined,
    prices: {
      status: 'ready',
      data: {
        code: '310440103',
        period: { from: 2021, to: 2025 },
        propertyTypes: [
          {
            propertyType: 'house',
            price: { medianPricePerSqm: 3610, sales: 90 },
            years: [2021, 2022, 2023, 2024, 2025].map((year) => ({
              year,
              price: { medianPricePerSqm: 3610, sales: 18 },
            })),
          },
          { propertyType: 'apartment', price: null, years: [] },
        ],
      },
    },
    rents: {
      status: 'ready',
      data: {
        code: '310440103',
        communeCode: '31044',
        propertyTypes: [
          {
            propertyType: 'apartment',
            estimate: {
              rentPerSqm: 13.5358,
              lowerPerSqm: 11.7484,
              upperPerSqm: 15.5953,
              scale: 'commune',
              reliability: 'reliable',
            },
          },
          {
            propertyType: 'house',
            estimate: {
              rentPerSqm: 14.9235,
              lowerPerSqm: 11.4391,
              upperPerSqm: 19.4691,
              scale: 'commune',
              reliability: 'reliable',
            },
          },
        ],
        retrievedOn: '2026-11-20',
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="relative h-180 w-100">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodPanel>;

const centreAncien: Neighbourhood = {
  code: '310440103',
  name: 'Centre Ancien',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: {
    diagnoses: 417,
    counts: [
      { label: 'A', count: 12 },
      { label: 'B', count: 48 },
      { label: 'C', count: 230 },
      { label: 'D', count: 80 },
      { label: 'E', count: 30 },
      { label: 'F', count: 12 },
      { label: 'G', count: 5 },
    ],
  },
  constructionPeriods: {
    diagnoses: 260,
    counts: [
      { from: null, to: 1948, count: 20 },
      { from: 1949, to: 1974, count: 60 },
      { from: 1975, to: 2000, count: 90 },
      { from: 2001, to: 2012, count: 50 },
      { from: 2013, to: null, count: 40 },
    ],
  },
  housing: { status: 'missing' },
  heatIsland: null,
  livingStandard: {
    median: 27270,
    middleHalf: { from: 20160, to: 36420 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

const withoutDiagnosis: Neighbourhood = {
  ...centreAncien,
  code: '310440107',
  name: 'Zone d’Activités Sud',
  energyLabels: {
    diagnoses: 0,
    counts: centreAncien.energyLabels.counts.map(({ label }) => ({
      label,
      count: 0,
    })),
  },
  constructionPeriods: {
    diagnoses: 0,
    counts: centreAncien.constructionPeriods.counts.map((period) => ({
      ...period,
      count: 0,
    })),
  },
};

export const WithDiagnoses: Story = {
  args: { selection: { status: 'ready', neighbourhood: centreAncien } },
};

export const WithoutDiagnosis: Story = {
  args: { selection: { status: 'ready', neighbourhood: withoutDiagnosis } },
};

export const Loading: Story = {
  args: { selection: { status: 'loading', code: '310440103' } },
};

export const Unavailable: Story = {
  args: { selection: { status: 'error', code: '310440103' } },
};

export const NotInTerritory: Story = {
  args: { selection: { status: 'not-found', code: '310449999' } },
};

export const PricesUnavailable: Story = {
  args: {
    selection: { status: 'ready', neighbourhood: centreAncien },
    prices: { status: 'error' },
  },
};

export const RentsUnavailable: Story = {
  args: {
    selection: { status: 'ready', neighbourhood: centreAncien },
    rents: { status: 'error' },
  },
};

const bothPrices = {
  status: 'ready' as const,
  data: {
    code: '310440103',
    period: { from: 2021, to: 2025 },
    propertyTypes: [
      {
        propertyType: 'house' as const,
        price: { medianPricePerSqm: 3960, sales: 65 },
        years: [],
      },
      {
        propertyType: 'apartment' as const,
        price: { medianPricePerSqm: 3380, sales: 40 },
        years: [],
      },
    ],
  },
};

export const BothPrices: Story = {
  args: {
    selection: { status: 'ready', neighbourhood: centreAncien },
    prices: bothPrices,
  },
};

export const WithoutHousePrice: Story = {
  args: {
    selection: { status: 'ready', neighbourhood: centreAncien },
    prices: {
      ...bothPrices,
      data: {
        ...bothPrices.data,
        propertyTypes: bothPrices.data.propertyTypes.map((type) =>
          type.propertyType === 'house' ? { ...type, price: null } : type,
        ),
      },
    },
  },
};

export const PricesLoading: Story = {
  args: {
    selection: { status: 'ready', neighbourhood: centreAncien },
    prices: { status: 'loading' },
    rents: { status: 'loading' },
  },
};
