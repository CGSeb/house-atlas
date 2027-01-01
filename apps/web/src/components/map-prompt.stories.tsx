import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MapPrompt } from './map-prompt';

const meta: Meta<typeof MapPrompt> = {
  component: MapPrompt,
  decorators: [
    (Story) => (
      <div className="w-100 bg-surface-raised">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof MapPrompt>;

export const Drawing: Story = {
  args: { drawing: true, communes: 0, neighbourhoods: 0 },
};

export const NothingSelectable: Story = {
  args: { drawing: false, communes: 0, neighbourhoods: 0 },
};

export const CommunesOnly: Story = {
  args: { drawing: false, communes: 2, neighbourhoods: 0 },
};

export const NeighbourhoodsOnly: Story = {
  args: { drawing: false, communes: 0, neighbourhoods: 3 },
};

export const BothSelectable: Story = {
  args: { drawing: false, communes: 2, neighbourhoods: 3 },
};
