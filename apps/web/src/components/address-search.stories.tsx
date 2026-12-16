import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AddressSearch } from './address-search';

const meta: Meta<typeof AddressSearch> = {
  component: AddressSearch,
  args: { onSelect: () => undefined },
  decorators: [
    (Story) => (
      <div className="relative h-40 w-md">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof AddressSearch>;

export const Empty: Story = {};
export const Large: Story = { args: { size: 'large' } };
