import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AddressPanel } from './address-panel';

const meta: Meta<typeof AddressPanel> = {
  component: AddressPanel,
  args: { onClose: () => undefined },
  decorators: [
    (Story) => (
      <div className="relative h-48 w-88">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof AddressPanel>;

export const WithoutBuilding: Story = {
  args: {
    address: {
      id: '31044_0418_00004',
      label: '4 Allées de Gramont, 31130 Balma',
      rnbId: null,
      longitude: 1.4946,
      latitude: 43.6105,
    },
  },
};
