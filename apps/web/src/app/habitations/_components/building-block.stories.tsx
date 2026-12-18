import type { DwellingBuildingDetails } from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BuildingBlock } from './building-block';

const meta: Meta<typeof BuildingBlock> = {
  component: BuildingBlock,
  parameters: { layout: 'padded' },
  args: {
    rnbId: '1K3ZEF251TEQ',
    permits: [],
    parcelCount: 1,
    source: {
      title: 'Sources',
      name: 'RNB, BDNB (CSTB)',
      date: '18/11/2026',
      details: ['Référentiel national des bâtiments ; BDNB (CSTB)'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof BuildingBlock>;

export const AttachedBuildings: Story = {
  args: {
    details: {
      groupBuildingCount: 3,
      usage: 'individualHousing',
      constructionYear: 2000,
      wallMaterials: ['agglomerate', 'concrete'],
      roofMaterials: ['tile'],
      levelCount: 2,
      height: 3.3,
      dwellingCount: 10,
      renewablePotential: null,
      electricity: null,
      heritage: null,
      socialHousing: null,
      heatNetwork: null,
    },
  },
};

export const SingleBuilding: Story = {
  args: {
    details: {
      groupBuildingCount: 1,
      usage: 'individualHousing',
      constructionYear: 1962,
      wallMaterials: ['brick'],
      roofMaterials: ['tile'],
      levelCount: 2,
      height: 6,
      dwellingCount: 1,
      renewablePotential: null,
      electricity: null,
      heritage: null,
      socialHousing: null,
      heatNetwork: null,
    },
  },
};

export const UnknownFacts: Story = {
  args: {
    details: {
      groupBuildingCount: 1,
      usage: null,
      constructionYear: null,
      wallMaterials: [],
      roofMaterials: [],
      levelCount: null,
      height: null,
      dwellingCount: null,
      renewablePotential: null,
      electricity: null,
      heritage: null,
      socialHousing: null,
      heatNetwork: null,
    },
  },
};

const socialBuilding: DwellingBuildingDetails = {
  groupBuildingCount: 1,
  usage: 'collectiveHousing',
  constructionYear: 1972,
  wallMaterials: ['concrete'],
  roofMaterials: ['concrete'],
  levelCount: 6,
  height: 18,
  dwellingCount: 24,
  renewablePotential: null,
  electricity: null,
  heritage: null,
  socialHousing: { dwellingCount: 12, hasAccessibleDwelling: true },
  heatNetwork: null,
};

export const SocialHousing: Story = { args: { details: socialBuilding } };

export const AllDwellingsSocial: Story = {
  args: {
    details: {
      ...socialBuilding,
      socialHousing: { dwellingCount: 24, hasAccessibleDwelling: false },
    },
  },
};

export const SocialHousingWithoutTotal: Story = {
  args: {
    details: {
      ...socialBuilding,
      dwellingCount: null,
      socialHousing: { dwellingCount: 12, hasAccessibleDwelling: null },
    },
  },
};

export const MissingFromTheBdnb: Story = { args: { details: null } };

export const WithoutBuilding: Story = { args: { rnbId: null, details: null } };

export const InDark: Story = {
  ...AttachedBuildings,
  globals: { theme: 'dark' },
};

export const OnAPhone: Story = {
  ...AttachedBuildings,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
