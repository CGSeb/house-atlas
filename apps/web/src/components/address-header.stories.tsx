import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AddressHeader } from './address-header';

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const meta: Meta<typeof AddressHeader> = {
  component: AddressHeader,
  parameters: { layout: 'fullscreen' },
  args: {
    address: '18 Rue Floréal, 31130 Balma',
    summary: [
      { text: 'Maison de 79 m²' },
      { text: 'construite en 2000' },
      { lead: 'quartier ', text: 'Le Château', href: '/quartiers/310440104' },
    ],
    position: { latitude: 43.61436, longitude: 1.49562 },
    onSelectAddress: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof AddressHeader>;

const BUILDING = {
  address: '12 Allée des Sports, 31130 Balma',
  summary: [
    { text: 'Immeuble de 24 logements' },
    { text: 'construit en 1972' },
    { lead: 'quartier ', text: 'Lasbordes', href: '/quartiers/310440102' },
    { text: 'Balma', href: '/communes/31044' },
  ],
} satisfies Story['args'];

const LONG_ADDRESS = {
  address:
    '128 bis Chemin de la Montagne des Grands Prés Fleuris, Résidence Les Hauts de Balma, 31130 Balma',
} satisfies Story['args'];

const NO_SUMMARY = {
  address: '2 Rue Floréal, 31130 Balma',
  summary: [],
} satisfies Story['args'];

export const HouseWide: Story = { globals: WIDE };
export const HousePhone: Story = { globals: PHONE };
export const BuildingWide: Story = { args: BUILDING, globals: WIDE };
export const BuildingPhone: Story = { args: BUILDING, globals: PHONE };
export const LongAddressWide: Story = { args: LONG_ADDRESS, globals: WIDE };
export const LongAddressPhone: Story = { args: LONG_ADDRESS, globals: PHONE };
export const NoSummaryWide: Story = { args: NO_SUMMARY, globals: WIDE };
export const NoSummaryPhone: Story = { args: NO_SUMMARY, globals: PHONE };
