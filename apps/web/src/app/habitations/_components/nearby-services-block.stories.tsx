import type { NearbyServices } from '@house-atlas/shared';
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

const meta: Meta<typeof NearbyServicesBlock> = {
  component: NearbyServicesBlock,
  parameters: { layout: 'padded' },
  args: {
    source: {
      title: 'Sources',
      name: 'Insee, Éducation nationale, Tisséo',
      date: '20/11/2026',
      details: ['Insee, données récupérées le 20/11/2026'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof NearbyServicesBlock>;

export const Ready: Story = { args: { state: { status: 'ready', services } } };

export const NothingWithinFiveKm: Story = {
  args: { state: { status: 'ready', services: nothingNearby } },
};

export const Loading: Story = { args: { state: { status: 'loading' } } };

export const Failed: Story = { args: { state: { status: 'error' } } };

export const InDark: Story = { ...Ready, globals: { theme: 'dark' } };

export const OnAPhone: Story = {
  ...Ready,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
