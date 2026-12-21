import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type {
  Commune,
  CommunePrices,
  CommuneRents,
  Territory,
} from '@house-atlas/shared';
import { CommuneSheet } from './commune-sheet';
import type { CommuneSheetProps } from './commune-sheet-props';

const meta: Meta<typeof CommuneSheet> = {
  component: CommuneSheet,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof CommuneSheet>;

const PHONE = { viewport: { value: 'mobile1', isRotated: false } };

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

const labels = (...counts: number[]): Commune['energyLabels'] => ({
  diagnoses: counts.reduce((sum, count) => sum + count, 0),
  counts: LABELS.map((label, index) => ({ label, count: counts[index] ?? 0 })),
});

const periods = (...counts: number[]): Commune['constructionPeriods'] => ({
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

const ZONES = [
  ['310440101', 'Centre', 3610],
  ['310440103', 'Centre Ancien', 3720],
  ['310440102', 'La Plaine', 3480],
  ['310440106', 'Lasbordes', 3290],
  ['310440104', 'Le Château', 3380],
  ['310440105', 'Saint-Clair-Coteaux', 3550],
  ['310440108', 'Zone d’Activités Nord', null],
  ['310440107', 'Zone d’Activités Sud', null],
] as const;

const balma: Commune = {
  code: '31044',
  name: 'Balma',
  buildings: 6315,
  energyLabels: labels(120, 410, 1730, 640, 210, 70, 25),
  housing: { status: 'missing' },
  constructionPeriods: periods(60, 180, 1290, 420, 630),
  livingStandard: {
    median: 28580,
    middleHalf: { from: 20260, to: 38470 },
    franceMedian: 23080,
  },
  neighbourhoods: ZONES.map(([code, name]) => ({
    code,
    name,
    kind: code.endsWith('07') || code.endsWith('08') ? 'activity' : 'housing',
  })),
};

const balmaPrices: CommunePrices = {
  code: '31044',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3980, sales: 312 },
      years: years([3720, 70], [4310, 66], null, [3890, 58], [3850, 61]),
    },
    {
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3450, sales: 1210 },
      years: years(
        [3380, 260],
        [3490, 251],
        [3520, 228],
        [3410, 214],
        [3460, 257],
      ),
    },
  ],
  neighbourhoods: ZONES.map(([code, , price]) => ({
    code,
    medianPricePerSqm: price,
  })),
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

const balmaRents: CommuneRents = {
  code: '31044',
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
      ...ZONES.map(([code, name]) => [code, name]),
      ['314110000', 'Pechbusque'],
    ]
      .toSorted(([first = ''], [second = '']) => first.localeCompare(second))
      .map(([code = '', name = ''], index) => ({
        code,
        name,
        path: square(index % 3, -1 - Math.floor(index / 3)),
      })),
  },
};

const balmaSheet: CommuneSheetProps = {
  commune: balma,
  prices: { status: 'ready', data: balmaPrices },
  rents: { status: 'ready', data: balmaRents },
  territory,
};

const pechbusqueSheet: CommuneSheetProps = {
  commune: {
    code: '31411',
    name: 'Pechbusque',
    buildings: 634,
    energyLabels: labels(11, 8, 18, 33, 10, 5, 1),
    housing: { status: 'missing' },
    constructionPeriods: periods(4, 11, 16, 7, 9),
    livingStandard: { median: 36660, middleHalf: null, franceMedian: 23080 },
    neighbourhoods: [
      { code: '314110000', name: 'Pechbusque', kind: 'wholeCommune' },
    ],
  },
  prices: {
    status: 'ready',
    data: {
      code: '31411',
      period: { from: 2021, to: 2025 },
      propertyTypes: [
        {
          propertyType: 'house',
          price: { medianPricePerSqm: 3490, sales: 21 },
          years: years(null, [3410, 5], null, null, [4010, 6]),
        },
        { propertyType: 'apartment', price: null, years: [] },
      ],
      neighbourhoods: [{ code: '314110000', medianPricePerSqm: null }],
    },
  },
  rents: {
    status: 'ready',
    data: {
      code: '31411',
      propertyTypes: [
        { propertyType: 'apartment', estimate: null },
        { propertyType: 'house', estimate: null },
      ],
      retrievedOn: '2026-11-20',
    },
  },
  territory,
};

const withoutDiagnosis: CommuneSheetProps = {
  ...balmaSheet,
  commune: { ...balma, energyLabels: labels(), constructionPeriods: periods() },
};

const partsUnavailable: CommuneSheetProps = {
  commune: balma,
  prices: { status: 'error' },
  rents: { status: 'error' },
  territory: null,
};

export const BalmaCommune: Story = { args: balmaSheet };
export const BalmaCommuneOnAPhone: Story = {
  args: balmaSheet,
  globals: PHONE,
};
export const NotSplitWithoutEstimate: Story = { args: pechbusqueSheet };
export const NotSplitOnAPhone: Story = {
  args: pechbusqueSheet,
  globals: PHONE,
};
export const WithoutDiagnosis: Story = { args: withoutDiagnosis };
export const WithoutDiagnosisOnAPhone: Story = {
  args: withoutDiagnosis,
  globals: PHONE,
};
export const PartsUnavailable: Story = { args: partsUnavailable };
export const PartsUnavailableOnAPhone: Story = {
  args: partsUnavailable,
  globals: PHONE,
};
