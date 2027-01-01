import type {
  DwellingInternet,
  InternetAccess,
  NearbyServices,
} from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NearbyServicesBlock } from './nearby-services-block';

const none = { nearest: null, withinOneKm: 0 };
const near = (distance: number, withinOneKm: number) => ({
  nearest: { distance, name: null, sector: null },
  withinOneKm,
});

const services: NearbyServices = {
  amenities: {
    nursery: near(620, 2),
    nurserySchool: near(380, 1),
    elementarySchool: near(410, 1),
    middleSchool: {
      nearest: {
        distance: 1100,
        name: 'Collège Jean Rostand',
        sector: 'public',
      },
      withinOneKm: 0,
    },
    highSchool: {
      nearest: {
        distance: 1500,
        name: 'Lycée professionnel Stéphane Hessel',
        sector: 'public',
      },
      withinOneKm: 0,
    },
    generalPractitioner: near(240, 15),
    pharmacy: near(520, 3),
    emergency: none,
    bakery: near(490, 6),
    grocery: near(700, 2),
    postOffice: near(1300, 0),
    trainStation: {
      nearest: { distance: 4300, name: 'Montrabé', sector: null },
      withinOneKm: 0,
    },
  },
  stop: {
    id: 'stop_area:SA_1210',
    name: 'Mapad',
    distance: 233,
    lines: [
      { mode: 'bus', name: '72' },
      { mode: 'bus', name: 'L1' },
    ],
  },
  station: {
    id: 'stop_area:SA_20',
    name: 'Argoulets',
    distance: 1900,
    lines: [{ mode: 'metro', name: 'A' }],
  },
};

const nothingNearby: NearbyServices = {
  amenities: {
    nursery: none,
    nurserySchool: none,
    elementarySchool: none,
    middleSchool: none,
    highSchool: none,
    generalPractitioner: none,
    pharmacy: none,
    emergency: none,
    bakery: none,
    grocery: none,
    postOffice: none,
    trainStation: none,
  },
  stop: null,
  station: null,
};

const fibre: InternetAccess = {
  technology: 'fibre',
  buildingCount: 2,
  download: { min: 1000, max: null },
  operators: ['Free', 'Orange', 'SFR', 'Bouygues Telecom'],
};

const cable: InternetAccess = {
  technology: 'cable',
  buildingCount: 1,
  download: { min: 100, max: 1000 },
  operators: ['SFR'],
};

const copper: InternetAccess = {
  technology: 'copper',
  buildingCount: 2,
  download: { min: 6, max: 25 },
  operators: ['Orange', 'SFR'],
};

const fixed4g: InternetAccess = {
  technology: 'fixed4g',
  buildingCount: 2,
  download: { min: 20, max: 100 },
  operators: ['Bouygues Telecom'],
};

const internet: DwellingInternet = {
  buildingCount: 2,
  accesses: [fibre, cable, copper, fixed4g],
};

const meta: Meta<typeof NearbyServicesBlock> = {
  component: NearbyServicesBlock,
  parameters: { layout: 'fullscreen' },
  args: {
    internet,
    source: {
      title: 'Sources',
      name: 'ARCEP, BPE (Insee), Éducation nationale, Tisséo',
      date: '18/12/2026',
      details: [
        'Ma connexion internet (ARCEP), situation au 30 septembre 2026, données récupérées le 18/12/2026',
        'Base permanente des équipements 2025 (Insee), Annuaire de l’éducation (ministère de l’Éducation nationale), réseau Tisséo (licence ODbL), données récupérées le 20/11/2026',
      ],
    },
  },
};

export default meta;
type Story = StoryObj<typeof NearbyServicesBlock>;

const wide = { viewport: { value: 'wide', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };
const ready = { state: { status: 'ready' as const, services } };
const loading = { state: { status: 'loading' as const } };
const failed = { state: { status: 'error' as const } };

export const ServicesWide: Story = { globals: wide, args: ready };
export const ServicesPhone: Story = { globals: phone, args: ready };
export const NothingWithinFiveKmWide: Story = {
  globals: wide,
  args: { ...ready, state: { status: 'ready', services: nothingNearby } },
};
export const NothingWithinFiveKmPhone: Story = {
  globals: phone,
  args: { ...ready, state: { status: 'ready', services: nothingNearby } },
};
export const LoadingWide: Story = { globals: wide, args: loading };
export const LoadingPhone: Story = { globals: phone, args: loading };
export const FailedWide: Story = { globals: wide, args: failed };
export const FailedPhone: Story = { globals: phone, args: failed };
export const UnknownAddressWide: Story = {
  globals: wide,
  args: { ...ready, internet: null },
};
export const UnknownAddressPhone: Story = {
  globals: phone,
  args: { ...ready, internet: null },
};
export const WithoutFibreWide: Story = {
  globals: wide,
  args: {
    ...ready,
    internet: { buildingCount: 2, accesses: [copper, fixed4g] },
  },
};
export const WithoutFibrePhone: Story = {
  globals: phone,
  args: {
    ...ready,
    internet: { buildingCount: 2, accesses: [copper, fixed4g] },
  },
};
