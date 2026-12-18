import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NeighbourhoodHeatIsland } from './neighbourhood-heat-island';

const meta: Meta<typeof NeighbourhoodHeatIsland> = {
  component: NeighbourhoodHeatIsland,
  decorators: [
    (Story) => (
      <div className="w-240 max-w-full">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodHeatIsland>;

export const LessMarked: Story = {
  args: {
    neighbourhood: {
      kind: 'housing',
      heatIsland: { intensity: 5.8, level: 'low' },
    },
  },
};

export const InTheAverage: Story = {
  args: {
    neighbourhood: {
      kind: 'housing',
      heatIsland: { intensity: 7, level: 'medium' },
    },
  },
};

export const MoreMarked: Story = {
  args: {
    neighbourhood: {
      kind: 'housing',
      heatIsland: { intensity: 8.4, level: 'high' },
    },
  },
};

export const WholeCommune: Story = {
  args: {
    neighbourhood: {
      kind: 'wholeCommune',
      heatIsland: { intensity: 6.5, level: 'medium' },
    },
  },
};

export const NotStudied: Story = {
  args: { neighbourhood: { kind: 'housing', heatIsland: null } },
};

export const CommuneNotStudied: Story = {
  args: { neighbourhood: { kind: 'wholeCommune', heatIsland: null } },
};
