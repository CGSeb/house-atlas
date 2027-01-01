import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Neighbourhood } from '@house-atlas/shared';
import { HousingProfile } from './housing-profile';

type Housing = Neighbourhood['housing'];

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const available: Housing = {
  status: 'available',
  reliable: true,
  dwellings: 1614,
  mainResidences: 1431,
  uses: { main: 1431, secondary: 121, vacant: 62 },
  types: { houses: 388, apartments: 1226, others: 0 },
  occupancies: {
    owners: 502,
    unfurnishedPrivateTenants: 391,
    socialTenants: 312,
    furnishedTenants: 141,
    freeOccupants: 85,
  },
  rooms: { one: 301, two: 418, three: 389, four: 216, fiveOrMore: 107 },
  constructionPeriods: [
    { from: null, to: 1918, count: 42 },
    { from: 1919, to: 1945, count: 98 },
    { from: 1946, to: 1970, count: 211 },
    { from: 1971, to: 1990, count: 392 },
    { from: 1991, to: 2005, count: 401 },
    { from: 2006, to: 2020, count: 287 },
  ],
};

const meta: Meta<typeof HousingProfile> = {
  component: HousingProfile,
  args: { housing: available, subject: 'neighbourhood' },
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof HousingProfile>;

export const Wide: Story = { globals: WIDE };

export const Phone: Story = { globals: PHONE };

export const UnreliableWide: Story = {
  args: {
    housing: { ...available, reliable: false },
  },
  globals: WIDE,
};

export const UnreliablePhone: Story = {
  args: {
    housing: { ...available, reliable: false },
  },
  globals: PHONE,
};

export const InsufficientWide: Story = {
  args: { housing: { status: 'insufficient' } },
  globals: WIDE,
};

export const InsufficientPhone: Story = {
  args: { housing: { status: 'insufficient' } },
  globals: PHONE,
};

export const MissingWide: Story = {
  args: { housing: { status: 'missing' } },
  globals: WIDE,
};

export const MissingPhone: Story = {
  args: { housing: { status: 'missing' } },
  globals: PHONE,
};
