import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { NeighbourhoodRents } from '@house-atlas/shared';
import type { DataState } from '@/lib/use-neighbourhood-data';
import {
  BuildingsFigure,
  PriceFigures,
  RentFigure,
} from './neighbourhood-figures';

const meta: Meta<typeof PriceFigures> = {
  component: PriceFigures,
  args: {
    prices: {
      status: 'ready',
      data: {
        code: '314110000',
        period: { from: 2021, to: 2025 },
        propertyTypes: [
          {
            propertyType: 'house',
            price: { medianPricePerSqm: 3490, sales: 21 },
            years: [],
          },
          { propertyType: 'apartment', price: null, years: [] },
        ],
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="grid w-90 grid-cols-2 gap-2">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof PriceFigures>;

export const Prices: Story = {};

export const PricesLoading: Story = { args: { prices: { status: 'loading' } } };

export const PricesUnavailable: Story = {
  args: { prices: { status: 'error' } },
};

export const RentAndBuildings: Story = {
  render: () => (
    <>
      <RentFigure
        rents={{
          status: 'ready',
          data: {
            code: '310440103',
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
            ],
            retrievedOn: '2026-11-20',
          },
        }}
      />
      <BuildingsFigure buildings={953} />
    </>
  ),
};

export const NoRentEstimate: Story = {
  render: () => (
    <RentFigure
      rents={{
        status: 'ready',
        data: {
          code: '314110000',
          propertyTypes: [{ propertyType: 'apartment', estimate: null }],
          retrievedOn: null,
        },
      }}
    />
  ),
};

const balmaRents: DataState<NeighbourhoodRents> = {
  status: 'ready',
  data: {
    code: '310440102',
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
};

export const RentsOfTheCommune: Story = {
  render: () => (
    <>
      <RentFigure rents={balmaRents} propertyType="apartment" communeInLabel />
      <RentFigure rents={balmaRents} propertyType="house" communeInLabel />
    </>
  ),
};

export const CommuneHouseRent: Story = {
  render: () => (
    <RentFigure
      rents={{
        status: 'ready',
        data: {
          code: '31044',
          propertyTypes: [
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
      }}
      propertyType="house"
      aboutCommune
    />
  ),
};
