import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DrawingRows } from './drawing-rows';

const meta: Meta<typeof DrawingRows> = {
  component: DrawingRows,
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof DrawingRows>;

export const Rows: Story = {
  args: {
    rows: [
      { label: 'Usage', value: 'Habitat individuel' },
      { label: 'Année, selon les fichiers fonciers', value: '2000' },
      {
        label: 'Accessibilité',
        value: 'Aucun logement accessible signalé',
        detail: 'Selon le bailleur, au 1er janvier 2025.',
      },
    ],
  },
};
