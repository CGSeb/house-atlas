import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type {
  Neighbourhood,
  NeighbourhoodPrices,
  NeighbourhoodRents,
  Territory,
} from '@house-atlas/shared';
import type { NeighbourhoodHeroProps as SheetArgs } from './neighbourhood-hero';
import { NeighbourhoodSheet } from './neighbourhood-sheet';

const meta: Meta<typeof NeighbourhoodSheet> = {
  component: NeighbourhoodSheet,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodSheet>;

const PHONE = { viewport: { value: 'mobile1', isRotated: false } };

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

const labels = (...counts: number[]): Neighbourhood['energyLabels'] => ({
  diagnoses: counts.reduce((sum, count) => sum + count, 0),
  counts: LABELS.map((label, index) => ({ label, count: counts[index] ?? 0 })),
});

const periods = (
  ...counts: number[]
): Neighbourhood['constructionPeriods'] => ({
  diagnoses: counts.reduce((sum, count) => sum + count, 0),
  counts: [
    { from: null, to: 1948, count: counts[0] ?? 0 },
    { from: 1949, to: 1974, count: counts[1] ?? 0 },
    { from: 1975, to: 2000, count: counts[2] ?? 0 },
    { from: 2001, to: 2012, count: counts[3] ?? 0 },
    { from: 2013, to: null, count: counts[4] ?? 0 },
  ],
});

const years = (...prices: ([number, number] | null)[]) =>
  prices.map((price, index) => ({
    year: 2021 + index,
    price:
      price === null ? null : { medianPricePerSqm: price[0], sales: price[1] },
  }));

const laPlaine: Neighbourhood = {
  code: '310440102',
  name: 'La Plaine',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 481,
  energyLabels: labels(14, 57, 458, 192, 27, 8, 0),
  constructionPeriods: periods(5, 26, 330, 38, 82),
  housing: { status: 'missing' },
  heatIsland: { intensity: 7.1, level: 'medium' },
  livingStandard: {
    median: 25980,
    middleHalf: { from: 19500, to: 33070 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

const laPlainePrices: NeighbourhoodPrices = {
  code: '310440102',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 4070, sales: 41 },
      years: years([3750, 10], [4520, 9], null, null, [3930, 10]),
    },
    {
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3480, sales: 228 },
      years: years([3410, 55], [3500, 52], [3620, 44], [3470, 33], [3360, 44]),
    },
  ],
};

const estimate = (
  rentPerSqm: number,
  lowerPerSqm: number,
  upperPerSqm: number,
) => ({
  rentPerSqm,
  lowerPerSqm,
  upperPerSqm,
  scale: 'commune' as const,
  reliability: 'reliable' as const,
});

const balmaRents: NeighbourhoodRents = {
  code: '310440102',
  communeCode: '31044',
  propertyTypes: [
    { propertyType: 'apartment', estimate: estimate(13.54, 11.75, 15.6) },
    { propertyType: 'house', estimate: estimate(14.92, 11.44, 19.47) },
  ],
  retrievedOn: '2026-11-20',
};

const square = (column: number, row: number): string => {
  const [x, y] = [column * 1000, row * 1000];
  return `M ${x} ${y} L ${x + 1000} ${y} ${x + 1000} ${y + 1000} ${x} ${y + 1000} Z`;
};

const territory: Territory = {
  neighbourhoods: 9,
  buildings: 8186,
  diagnoses: 3700,
  outline: {
    viewBox: '0 -3000 3000 3000',
    zones: [
      ['310440101', 'Centre'],
      ['310440102', 'La Plaine'],
      ['310440103', 'Centre Ancien'],
      ['310440104', 'Le Château'],
      ['310440105', 'Saint-Clair-Coteaux'],
      ['310440106', 'Lasbordes'],
      ['310440107', 'Zone d’Activités Sud'],
      ['310440108', 'Zone d’Activités Nord'],
      ['314110000', 'Pechbusque'],
    ].map(([code = '', name = ''], index) => ({
      code,
      name,
      path: square(index % 3, -1 - Math.floor(index / 3)),
    })),
  },
};

const plaine: SheetArgs = {
  neighbourhood: laPlaine,
  prices: { status: 'ready', data: laPlainePrices },
  rents: { status: 'ready', data: balmaRents },
  territory,
};

const pechbusque: SheetArgs = {
  neighbourhood: {
    code: '314110000',
    name: 'Pechbusque',
    kind: 'wholeCommune',
    communeCode: '31411',
    communeName: 'Pechbusque',
    buildings: 634,
    energyLabels: labels(11, 8, 18, 33, 10, 5, 1),
    housing: { status: 'missing' },
    constructionPeriods: periods(4, 11, 16, 7, 9),
    heatIsland: null,
    livingStandard: {
      median: 36660,
      middleHalf: null,
      communeMedian: null,
      franceMedian: 23080,
    },
  },
  prices: {
    status: 'ready',
    data: {
      code: '314110000',
      period: { from: 2021, to: 2025 },
      propertyTypes: [
        {
          propertyType: 'house',
          price: { medianPricePerSqm: 3490, sales: 21 },
          years: years(null, [3410, 5], null, null, [4010, 6]),
        },
        { propertyType: 'apartment', price: null, years: [] },
      ],
    },
  },
  rents: {
    status: 'ready',
    data: {
      code: '314110000',
      communeCode: '31411',
      propertyTypes: [
        { propertyType: 'apartment', estimate: null },
        { propertyType: 'house', estimate: null },
      ],
      retrievedOn: '2026-11-20',
    },
  },
  territory,
};

const activityZone: SheetArgs = {
  ...plaine,
  neighbourhood: {
    ...laPlaine,
    code: '310440107',
    name: 'Zone d’Activités Sud',
    kind: 'activity',
    buildings: 395,
  },
};

const partsUnavailable: SheetArgs = {
  neighbourhood: laPlaine,
  prices: { status: 'error' },
  rents: { status: 'error' },
  territory: null,
};

export const BalmaNeighbourhood: Story = { args: plaine };
export const BalmaNeighbourhoodOnAPhone: Story = {
  args: plaine,
  globals: PHONE,
};
export const WholeCommuneWithoutEstimate: Story = { args: pechbusque };
export const WholeCommuneOnAPhone: Story = {
  args: pechbusque,
  globals: PHONE,
};
export const ActivityZone: Story = { args: activityZone };
export const PartsUnavailable: Story = { args: partsUnavailable };
export const PartsUnavailableOnAPhone: Story = {
  args: partsUnavailable,
  globals: PHONE,
};
