import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MapViews } from './map-views';

const meta: Meta<typeof MapViews> = {
  component: MapViews,
  args: { view: 'houses', onChange: () => undefined },
};

export default meta;
type Story = StoryObj<typeof MapViews>;

export const Houses: Story = {
  globals: { viewport: { value: 'wide', isRotated: false } },
};
export const Neighbourhoods: Story = {
  args: { view: 'neighbourhoods' },
  globals: { viewport: { value: 'wide', isRotated: false } },
};
export const Overview: Story = { args: { view: 'overview' } };
export const HousesPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
export const NeighbourhoodsPhone: Story = {
  args: { view: 'neighbourhoods' },
  globals: { viewport: { value: 'phone', isRotated: false } },
};
