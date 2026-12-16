import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CondominiumBlock } from './condominium-block';

const meta: Meta<typeof CondominiumBlock> = {
  component: CondominiumBlock,
  parameters: { layout: 'padded' },
  args: {
    rnbId: '29SEZFRXTAXT',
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

export const Registered: Story = {
  args: {
    condominium: {
      id: 'AA2582104',
      name: 'BOTANICA',
      lotCount: 44,
      dwellingLotCount: 18,
      parkingLotCount: 26,
      constructionPeriod: 'since2011',
      managerType: 'professional',
      mandate: 'current',
    },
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

export const InDark: Story = { ...Registered, globals: { theme: 'dark' } };

export const OnAPhone: Story = {
  ...Registered,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
