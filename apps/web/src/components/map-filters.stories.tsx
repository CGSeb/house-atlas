import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NO_FILTER } from '@/lib/map-filters';
import { MapFilters } from './map-filters';

const meta: Meta<typeof MapFilters> = {
  component: MapFilters,
  args: { filters: NO_FILTER, onChange: () => undefined },
  decorators: [
    (Story) => (
      <div className="relative h-[32rem] w-full">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof MapFilters>;

export const EveryBuilding: Story = {
  globals: { viewport: { value: 'wide', isRotated: false } },
};

export const Filtered: Story = {
  args: {
    filters: {
      labels: ['A', 'B', 'C'],
      periods: ['2001-2012', '2013-et-apres'],
    },
  },
};

export const NothingShown: Story = {
  args: { filters: { ...NO_FILTER, labels: [] } },
};

export const ZoomedOut: Story = { args: { view: 'overview' } };
export const HousesPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
export const NeighbourhoodsPhone: Story = {
  args: { view: 'neighbourhoods' },
  globals: { viewport: { value: 'phone', isRotated: false } },
};
export const Neighbourhoods: Story = {
  args: { view: 'neighbourhoods' },
  globals: { viewport: { value: 'wide', isRotated: false } },
};
