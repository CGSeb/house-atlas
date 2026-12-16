import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SheetPage, SheetUnavailable } from './sheet-page';

const meta: Meta<typeof SheetPage> = {
  component: SheetPage,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof SheetPage>;

const PHONE = { viewport: { value: 'mobile1', isRotated: false } };

const NOT_FOUND = {
  title: 'Quartier introuvable',
  children: (
    <p>
      Ce quartier n’existe pas dans le territoire chargé. Choisissez-le depuis
      la carte pour ouvrir sa fiche.
    </p>
  ),
};

export const NeighbourhoodNotFound: Story = { args: NOT_FOUND };
export const NeighbourhoodNotFoundOnAPhone: Story = {
  args: NOT_FOUND,
  globals: PHONE,
};
export const Unavailable: Story = {
  render: () => <SheetUnavailable subject="ce quartier" />,
};
export const UnavailableOnAPhone: Story = {
  render: () => <SheetUnavailable subject="ce quartier" />,
  globals: PHONE,
};
