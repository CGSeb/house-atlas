import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PriceChart } from './price-chart';

const meta: Meta<typeof PriceChart> = {
  component: PriceChart,
  decorators: [
    (Story) => (
      <div className="w-160 max-w-full bg-surface-raised p-4 text-foreground">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof PriceChart>;

const years = (...prices: ([number, number] | null)[]) =>
  prices.map((price, index) => ({
    year: 2021 + index,
    price:
      price === null ? null : { medianPricePerSqm: price[0], sales: price[1] },
  }));

export const CutByAYearUnderFiveSales: Story = {
  args: {
    prices: {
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
          years: years(
            [3410, 55],
            [3500, 52],
            [3620, 44],
            [3470, 33],
            [3360, 44],
          ),
        },
      ],
    },
  },
};

export const WithoutAnyYear: Story = {
  args: {
    prices: {
      code: '310440107',
      period: { from: 2021, to: 2025 },
      propertyTypes: [
        {
          propertyType: 'house',
          price: { medianPricePerSqm: 4120, sales: 12 },
          years: years(null, null, null, null, null),
        },
      ],
    },
  },
};
