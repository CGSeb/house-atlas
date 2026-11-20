import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { NeighbourhoodPrices as Prices } from '@house-atlas/shared';
import { NeighbourhoodPrices } from './neighbourhood-prices';

const meta: Meta<typeof NeighbourhoodPrices> = {
  component: NeighbourhoodPrices,
  decorators: [
    (Story) => (
      <div className="w-72 bg-surface-raised p-4 text-sm text-foreground">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodPrices>;

const centreAncien: Prices = {
  code: '310440103',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3610, sales: 90 },
      years: [
        { year: 2021, price: { medianPricePerSqm: 3420, sales: 21 } },
        { year: 2022, price: { medianPricePerSqm: 3580, sales: 19 } },
        { year: 2023, price: null },
        { year: 2024, price: null },
        { year: 2025, price: { medianPricePerSqm: 3700, sales: 24 } },
      ],
    },
    { propertyType: 'apartment', price: null, years: [] },
  ],
};

export const Ready: Story = {
  args: { state: { status: 'ready', prices: centreAncien } },
};

export const Loading: Story = {
  args: { state: { status: 'loading' } },
};

export const Unavailable: Story = {
  args: { state: { status: 'error' } },
};
