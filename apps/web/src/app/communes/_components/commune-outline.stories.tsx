import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CommuneOutline } from './commune-outline';

const square = (column: number, row: number): string => {
  const [x, y] = [column * 1000, row * 1000];
  return `M ${x} ${y} L ${x + 1000} ${y} ${x + 1000} ${y + 1000} ${x} ${y + 1000} Z`;
};

const zone = (code: string, name: string, index: number) => ({
  code,
  name,
  path: square(index % 3, -1 - Math.floor(index / 3)),
});

const meta: Meta<typeof CommuneOutline> = {
  component: CommuneOutline,
  parameters: { layout: 'padded' },
  args: {
    code: '31044',
    name: 'Balma',
    outline: {
      viewBox: '0 -3000 3000 3000',
      zones: [
        zone('310440101', 'Centre', 0),
        zone('310440102', 'La Plaine', 1),
        zone('310440103', 'Centre Ancien', 3),
        zone('310440104', 'Le Château', 4),
        zone('314110000', 'Pechbusque', 2),
      ],
    },
  },
};

export default meta;

type Story = StoryObj<typeof CommuneOutline>;

export const SplitCommuneBesideAnother: Story = {};
export const NotSplitCommune: Story = {
  args: { code: '31411', name: 'Pechbusque' },
};
