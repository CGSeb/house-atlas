import type { DwellingBuildingDetails } from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BuildingBlock } from './building-block';

const meta: Meta<typeof BuildingBlock> = {
  component: BuildingBlock,
  globals: { viewport: { value: 'wide', isRotated: false } },
  parameters: { layout: 'fullscreen' },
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

export const SocialHousing: Story = {
  args: { kind: 'building', details: socialBuilding },
};

export const AllDwellingsSocial: Story = {
  args: {
    kind: 'building',
    details: {
      ...socialBuilding,
      socialHousing: { dwellingCount: 24, hasAccessibleDwelling: false },
    },
  },
};

export const SocialHousingWithoutTotal: Story = {
  args: {
    kind: 'building',
    details: {
      ...socialBuilding,
      dwellingCount: null,
      socialHousing: { dwellingCount: 12, hasAccessibleDwelling: null },
    },
  },
};

export const MissingFromTheBdnb: Story = { args: { details: null } };

export const WithoutBuilding: Story = { args: { rnbId: null, details: null } };

const phone = { viewport: { value: 'phone', isRotated: false } };
export const AttachedBuildingsPhone: Story = {
  ...AttachedBuildings,
  globals: phone,
};
export const SingleBuildingPhone: Story = { ...SingleBuilding, globals: phone };
export const UnknownFactsPhone: Story = { ...UnknownFacts, globals: phone };
export const SocialHousingPhone: Story = { ...SocialHousing, globals: phone };
export const AllDwellingsSocialPhone: Story = {
  ...AllDwellingsSocial,
  globals: phone,
};
export const SocialHousingWithoutTotalPhone: Story = {
  ...SocialHousingWithoutTotal,
  globals: phone,
};
export const MissingFromTheBdnbPhone: Story = {
  ...MissingFromTheBdnb,
  globals: phone,
};
export const WithoutBuildingPhone: Story = {
  ...WithoutBuilding,
  globals: phone,
};
