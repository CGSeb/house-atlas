import type { DwellingCondominium } from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CondominiumBlock } from './condominium-block';

const meta: Meta<typeof CondominiumBlock> = {
  component: CondominiumBlock,
  globals: { viewport: { value: 'wide', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  args: {
    rnbId: '29SEZFRXTAXT',
    hasDetails: true,
    collective: false,
    source: {
      title: 'Source',
      name: 'RNIC (Anah)',
      date: '18/11/2026',
      details: ['Registre national des copropriétés (Anah)'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof CondominiumBlock>;

const example: DwellingCondominium = {
  id: 'AA2582104',
  name: 'BOTANICA',
  lotCount: 44,
  dwellingLotCount: 18,
  parkingLotCount: 26,
  constructionPeriod: 'since2011',
  managerType: 'professional',
  mandate: 'current',
};
export const Registered: Story = {
  args: {
    condominium: example,
  },
};

export const UnknownFacts: Story = {
  args: {
    condominium: {
      id: 'AA1234567',
      name: null,
      lotCount: null,
      dwellingLotCount: null,
      parkingLotCount: null,
      constructionPeriod: null,
      managerType: null,
      mandate: null,
    },
  },
};

export const NotRegistered: Story = { args: { condominium: null } };

export const WithoutBuilding: Story = {
  args: { rnbId: null, condominium: null },
};

export const UnregisteredBuilding: Story = {
  args: { condominium: null, collective: true },
};
export const WithoutDetails: Story = {
  args: { condominium: null, hasDetails: false },
};

export const NoParking: Story = {
  args: {
    condominium: {
      ...example,
      lotCount: 1,
      dwellingLotCount: 1,
      parkingLotCount: 0,
    },
  },
};
export const Large: Story = {
  args: {
    condominium: {
      ...example,
      lotCount: 296,
      dwellingLotCount: 148,
      parkingLotCount: 148,
      mandate: 'expiredWithoutSuccessor',
    },
  },
};
function phone(story: Story): Story {
  return {
    ...story,
    globals: { viewport: { value: 'phone', isRotated: false } },
  };
}
export const RegisteredPhone = phone(Registered);
export const UnknownFactsPhone = phone(UnknownFacts);
export const NotRegisteredPhone = phone(NotRegistered);
export const WithoutBuildingPhone = phone(WithoutBuilding);
export const UnregisteredBuildingPhone = phone(UnregisteredBuilding);
export const WithoutDetailsPhone = phone(WithoutDetails);
export const NoParkingPhone = phone(NoParking);
export const LargePhone = phone(Large);
