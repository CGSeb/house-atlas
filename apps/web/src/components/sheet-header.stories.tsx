import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SheetHeader } from './sheet-header';

const meta: Meta<typeof SheetHeader> = {
  component: SheetHeader,
  parameters: { layout: 'padded' },
  args: {
    title: '18 Rue Floréal, 31130 Balma',
    summary: 'Maison de 79 m² · construite en 2000 · quartier Le Château',
    crumbs: {
      commune: { name: 'Balma', code: '31044' },
      neighbourhood: { name: 'Le Château', code: '310440104' },
    },
    position: { latitude: 43.61436, longitude: 1.49562 },
  },
};

export default meta;

type Story = StoryObj<typeof SheetHeader>;

export const WithNeighbourhood: Story = {};
export const CommuneOnly: Story = {
  args: {
    title: '2 Rue Floréal, 31130 Balma',
    summary: '',
    crumbs: { commune: { name: 'Balma', code: null }, neighbourhood: null },
  },
};
