import type { Dwelling } from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { blockSource } from '../_lib/sheet-sources';
import { ReferencesBlock } from './references-block';

const address: Dwelling['address'] = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49,
  latitude: 43.61,
};

const neighbourhood = {
  code: '310440104',
  name: 'Le Château',
  commune: 'Balma',
  kind: 'housing',
} as const;

const dwelling = {
  address,
  parcels: [{ id: '31044000CB0555', area: 3021 }],
  iris: neighbourhood,
};

const meta: Meta<typeof ReferencesBlock> = {
  component: ReferencesBlock,
  parameters: { layout: 'fullscreen' },
  args: {
    dwelling,
    source: blockSource(
      {
        ban: '2026-11-18',
        rnb: '2026-11-18',
        parcels: '2026-11-18',
        iris: '2026-11-18',
      },
      'references',
    ),
  },
};

export default meta;

type Story = StoryObj<typeof ReferencesBlock>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

export const CompleteWide: Story = { globals: WIDE };
export const CompletePhone: Story = { ...CompleteWide, globals: PHONE };

export const MissingReferencesWide: Story = {
  globals: WIDE,
  args: {
    dwelling: {
      address: { ...address, rnbId: null },
      parcels: [],
      iris: null,
    },
  },
};
export const MissingReferencesPhone: Story = {
  ...MissingReferencesWide,
  globals: PHONE,
};

export const MultipleParcelsWide: Story = {
  globals: WIDE,
  args: {
    dwelling: {
      ...dwelling,
      parcels: [
        ...dwelling.parcels,
        { id: '31044000CB0556', area: null },
        { id: 'RéférenceCadastrale'.repeat(10), area: 20 },
      ],
    },
  },
};
export const MultipleParcelsPhone: Story = {
  ...MultipleParcelsWide,
  globals: PHONE,
};

export const ActivityWide: Story = {
  globals: WIDE,
  args: {
    dwelling: { ...dwelling, iris: { ...neighbourhood, kind: 'activity' } },
  },
};
export const ActivityPhone: Story = { ...ActivityWide, globals: PHONE };

export const VariousWide: Story = {
  globals: WIDE,
  args: {
    dwelling: { ...dwelling, iris: { ...neighbourhood, kind: 'various' } },
  },
};
export const VariousPhone: Story = { ...VariousWide, globals: PHONE };

export const WholeCommuneWide: Story = {
  globals: WIDE,
  args: {
    dwelling: {
      ...dwelling,
      iris: {
        code: '314110000',
        name: 'Pechbusque',
        commune: 'Pechbusque',
        kind: 'wholeCommune',
      },
    },
  },
};
export const WholeCommunePhone: Story = { ...WholeCommuneWide, globals: PHONE };

export const UnknownKindWide: Story = {
  globals: WIDE,
  args: { dwelling: { ...dwelling, iris: { ...neighbourhood, kind: null } } },
};
export const UnknownKindPhone: Story = { ...UnknownKindWide, globals: PHONE };
