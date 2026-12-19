import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { HomeStreet } from './home-street';

const meta: Meta<typeof HomeStreet> = {
  component: HomeStreet,
  parameters: { layout: 'fullscreen' },
  render: () => (
    <figure>
      <HomeStreet />
      <figcaption className="p-4">
        La rue de l’accueil : des maisons fermées et, au centre, une maison
        ouverte en coupe.
      </figcaption>
    </figure>
  ),
};

export default meta;

type Story = StoryObj<typeof HomeStreet>;

export const Wide: Story = {
  globals: { viewport: { value: 'wide', isRotated: false } },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
