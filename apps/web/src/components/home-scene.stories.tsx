import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AddressSearch } from './address-search';
import { HomeScene } from './home-scene';

const meta: Meta<typeof HomeScene> = {
  component: HomeScene,
  parameters: { layout: 'fullscreen' },
  args: {
    search: (
      <AddressSearch
        size="large"
        submitLabel="Ouvrir la maison"
        onSelect={() => undefined}
      />
    ),
  },
};

export default meta;

type Story = StoryObj<typeof HomeScene>;

export const Wide: Story = {
  globals: { viewport: { value: 'wide', isRotated: false } },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
