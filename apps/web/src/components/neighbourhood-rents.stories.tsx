import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { NeighbourhoodRents as Rents } from '@house-atlas/shared';
import { NeighbourhoodRents } from './neighbourhood-rents';

const meta: Meta<typeof NeighbourhoodRents> = {
  component: NeighbourhoodRents,
  args: { communeName: 'Balma' },
  decorators: [
    (Story) => (
      <div className="w-72 bg-surface-raised p-4 text-sm text-foreground">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodRents>;

const balma: Rents = {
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
};

const pechbusque: Rents = {
  code: '314110000',
  communeCode: '31411',
  propertyTypes: [
    {
      propertyType: 'apartment',
      estimate: {
        rentPerSqm: 12.6034,
        lowerPerSqm: 10.7798,
        upperPerSqm: 14.7354,
        scale: 'nearbyCommunes',
        reliability: 'fewListings',
      },
    },
    { propertyType: 'house', estimate: null },
  ],
  retrievedOn: '2026-11-20',
};

export const FromTheCommune: Story = {
  args: { state: { status: 'ready', data: balma } },
};

export const FromNearbyCommunes: Story = {
  args: {
    communeName: 'Pechbusque',
    state: { status: 'ready', data: pechbusque },
  },
};

export const NoEstimate: Story = {
  args: {
    state: {
      status: 'ready',
      data: {
        ...balma,
        propertyTypes: balma.propertyTypes.map(({ propertyType }) => ({
          propertyType,
          estimate: null,
        })),
      },
    },
  },
};

export const Loading: Story = {
  args: { state: { status: 'loading' } },
};

export const Unavailable: Story = {
  args: { state: { status: 'error' } },
};
