import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AddressSearch } from './address-search';
import { HomeHero } from './home-hero';

const meta: Meta<typeof HomeHero> = {
  component: HomeHero,
  parameters: { layout: 'fullscreen' },
  args: {
    search: <AddressSearch size="large" onSelect={() => undefined} />,
  },
};

export default meta;

type Story = StoryObj<typeof HomeHero>;

export const OnALargeScreen: Story = {};
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
