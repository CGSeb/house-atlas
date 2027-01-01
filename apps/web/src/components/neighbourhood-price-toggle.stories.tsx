import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NeighbourhoodPriceToggle } from './neighbourhood-price-toggle';

const meta: Meta<typeof NeighbourhoodPriceToggle> = {
  component: NeighbourhoodPriceToggle,
  args: { onChange: () => undefined },
  decorators: [
    (Story) => (
      <div className="maplibregl-ctrl maplibregl-ctrl-group inline-block bg-white">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodPriceToggle>;

export const Unchecked: Story = { args: { checked: false } };

export const Checked: Story = { args: { checked: true } };
