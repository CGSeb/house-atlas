import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { NeighbourhoodSummary } from '@/lib/neighbourhood-summary';
import { VisibleNeighbourhoods } from './visible-neighbourhoods';

const meta: Meta<typeof VisibleNeighbourhoods> = {
  component: VisibleNeighbourhoods,
  args: { onSelect: () => undefined, selectedCode: null },
  decorators: [
    (Story) => (
      <div className="w-100 bg-surface-raised">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof VisibleNeighbourhoods>;

const balma = [
  { code: '310440101', name: 'Centre', commune: 'Balma' },
  { code: '310440103', name: 'Centre Ancien', commune: 'Balma' },
  { code: '314110000', name: 'Pechbusque', commune: 'Pechbusque' },
];

function summary(
  code: string,
  buildings: number,
  counts: [number, number, number, number, number, number, number],
  apartment: { medianPricePerSqm: number; sales: number } | null,
): NeighbourhoodSummary {
  const labels = (['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const).map(
    (label, index) => ({ label, count: counts[index] ?? 0 }),
  );
  return {
    neighbourhood: {
      code,
      name: '',
      kind: 'housing',
      communeCode: code.slice(0, 5),
      communeName: null,
      buildings,
      energyLabels: {
        diagnoses: counts.reduce((sum, count) => sum + count, 0),
        counts: labels,
      },
      constructionPeriods: { diagnoses: 0, counts: [] },
      housing: { status: 'missing' },
      heatIsland: null,
      livingStandard: {
        median: null,
        middleHalf: null,
        communeMedian: null,
        franceMedian: 23080,
      },
    },
    prices: {
      code,
      period: { from: 2021, to: 2025 },
      propertyTypes: [
        { propertyType: 'house', price: null, years: [] },
        { propertyType: 'apartment', price: apartment, years: [] },
      ],
    },
  };
}

const SUMMARIES: Record<string, NeighbourhoodSummary> = {
  '310440101': summary('310440101', 1210, [9, 30, 97, 72, 29, 8, 0], {
    medianPricePerSqm: 3260,
    sales: 6,
  }),
  '310440103': summary('310440103', 953, [14, 77, 236, 102, 58, 23, 2], {
    medianPricePerSqm: 3250,
    sales: 63,
  }),
  '314110000': summary('314110000', 634, [11, 8, 18, 33, 10, 5, 1], null),
};

export const InView: Story = {
  args: {
    neighbourhoods: balma,
    summaryOf: (code) => {
      const data = SUMMARIES[code];
      return data === undefined
        ? { status: 'loading' }
        : { status: 'ready', data };
    },
  },
};

export const OneSelected: Story = {
  args: { ...InView.args, selectedCode: '310440103' },
};

export const Loading: Story = { args: { neighbourhoods: balma } };

export const ApiDown: Story = {
  args: { neighbourhoods: balma, summaryOf: () => ({ status: 'error' }) },
};

export const NoneInView: Story = { args: { neighbourhoods: [] } };

export const ManyInView: Story = {
  args: {
    neighbourhoods: Array.from({ length: 80 }, (_, index) => ({
      code: String(310440100 + index),
      name: `Quartier ${index + 1}`,
      commune: 'Toulouse',
    })),
  },
};

export const OnlyCommunesInView: Story = {
  args: { neighbourhoods: [], communesListed: true },
};
