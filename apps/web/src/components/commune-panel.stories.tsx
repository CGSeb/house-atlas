import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Commune, CommuneRents } from '@house-atlas/shared';
import { CommunePanel } from './commune-panel';

const ENERGY_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

const labels = (...counts: number[]): Commune['energyLabels'] => ({
  diagnoses: counts.reduce((sum, count) => sum + count, 0),
  counts: ENERGY_LABELS.map((label, index) => ({
    label,
    count: counts[index] ?? 0,
  })),
});

const balma: Commune = {
  code: '31044',
  name: 'Balma',
  buildings: 6315,
  energyLabels: labels(120, 410, 1730, 640, 210, 70, 25),
  housing: { status: 'missing' },
  constructionPeriods: { diagnoses: 0, counts: [] },
  livingStandard: {
    median: 28580,
    middleHalf: { from: 20260, to: 38470 },
    franceMedian: 23080,
  },
  neighbourhoods: Array.from({ length: 8 }, (_, index) => ({
    code: `3104401${String(index + 1).padStart(2, '0')}`,
    name: `Quartier ${index + 1}`,
    kind: 'housing' as const,
  })),
};

const pechbusque: Commune = {
  code: '31411',
  name: 'Pechbusque',
  buildings: 634,
  energyLabels: { diagnoses: 0, counts: [] },
  housing: { status: 'missing' },
  constructionPeriods: { diagnoses: 0, counts: [] },
  livingStandard: { median: 36660, middleHalf: null, franceMedian: 23080 },
  neighbourhoods: [
    { code: '314110000', name: 'Pechbusque', kind: 'wholeCommune' },
  ],
};

const rents: CommuneRents = {
  code: '31044',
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
    { propertyType: 'house', estimate: null },
  ],
  retrievedOn: '2026-11-20',
};

const meta: Meta<typeof CommunePanel> = {
  component: CommunePanel,
  args: {
    onClose: () => undefined,
    prices: {
      status: 'ready',
      data: {
        code: '31044',
        period: { from: 2021, to: 2025 },
        propertyTypes: [
          {
            propertyType: 'house',
            price: { medianPricePerSqm: 3980, sales: 312 },
            years: [],
          },
          { propertyType: 'apartment', price: null, years: [] },
        ],
        neighbourhoods: [],
      },
    },
    rents: { status: 'ready', data: rents },
  },
  decorators: [
    (Story) => (
      <div className="relative h-160 w-88">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof CommunePanel>;

export const Split: Story = {
  args: { selection: { status: 'ready', commune: balma } },
};

export const NotSplitWithoutDiagnosis: Story = {
  args: {
    selection: { status: 'ready', commune: pechbusque },
    rents: {
      status: 'ready',
      data: {
        ...rents,
        propertyTypes: rents.propertyTypes.map((type) => ({
          ...type,
          estimate: null,
        })),
      },
    },
  },
};

export const Loading: Story = {
  args: { selection: { status: 'loading', code: '31044', name: 'Balma' } },
};

export const Unavailable: Story = {
  args: { selection: { status: 'error', code: '31044', name: null } },
};

export const NotInTerritory: Story = {
  args: { selection: { status: 'not-found', code: '31999', name: null } },
};
