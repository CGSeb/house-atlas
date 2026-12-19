import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DisasterBricks } from './disaster-bricks';

const meta: Meta<typeof DisasterBricks> = {
  component: DisasterBricks,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <section aria-label="Arrêtés de catastrophe naturelle" className="p-4">
      <DisasterBricks {...args} />
    </section>
  ),
};

export default meta;

type Story = StoryObj<typeof DisasterBricks>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const FOUR_TYPES = [
  { name: 'Sécheresse', count: 13, end: 'le dernier en 2023' },
  {
    name: 'Inondations et coulées de boue',
    count: 9,
    end: 'le dernier en 2025',
  },
  { name: 'Mouvement de terrain', count: 1, end: 'en 1999' },
  { name: 'Tempête', count: 1, end: 'en 1982' },
];

const ONE_TYPE = [{ name: 'Sécheresse', count: 32, end: 'le dernier en 2023' }];

export const FourTypesWide: Story = {
  globals: WIDE,
  args: { rows: FOUR_TYPES },
};

export const FourTypesPhone: Story = {
  globals: PHONE,
  args: { rows: FOUR_TYPES },
};

export const OneTypeWide: Story = { globals: WIDE, args: { rows: ONE_TYPE } };

export const OneTypePhone: Story = { globals: PHONE, args: { rows: ONE_TYPE } };
