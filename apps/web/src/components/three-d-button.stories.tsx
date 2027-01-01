import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ThreeDButton } from './three-d-button';

const meta: Meta<typeof ThreeDButton> = {
  component: ThreeDButton,
  args: { onToggle: () => undefined },
  decorators: [
    (Story) => (
      <div className="maplibregl-ctrl maplibregl-ctrl-group inline-block bg-white">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ThreeDButton>;

export const Flat: Story = { args: { pressed: false } };

export const ThreeD: Story = { args: { pressed: true } };
