import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NeighbourhoodOutline } from './neighbourhood-outline';

const meta: Meta<typeof NeighbourhoodOutline> = {
  component: NeighbourhoodOutline,
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodOutline>;

export const AmongItsNeighbours: Story = {
  args: {
    code: '310440102',
    name: 'La Plaine',
    outline: {
      viewBox: '0 -2000 3000 2000',
      zones: [
        {
          code: '310440101',
          name: 'Centre',
          path: 'M 0 -2000 L 1000 -2000 1000 -1000 0 -1000 Z',
        },
        {
          code: '310440102',
          name: 'La Plaine',
          path: 'M 1000 -2000 L 2200 -2000 1800 -800 1000 -1000 Z',
        },
        {
          code: '310440103',
          name: 'Centre Ancien',
          path: 'M 0 -1000 L 1000 -1000 1000 0 0 0 Z',
        },
        {
          code: '310440104',
          name: 'Le Château',
          path: 'M 1000 -1000 L 1800 -800 3000 0 1000 0 Z',
        },
      ],
    },
  },
};
