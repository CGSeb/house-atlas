import type {
  DwellingBuildingDetails,
  DwellingPermit,
} from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BuildingBlock } from './building-block';

const building: DwellingBuildingDetails = {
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
};

const buildingPermit: DwellingPermit = {
  number: 'PC03104420C0039',
  kind: 'building',
  authorizedOn: '2020-10-09',
  nature: 'newConstruction',
  createdDwellings: 12,
  createdHousingArea: 169,
  createdPremisesArea: 460,
  progress: 'completed',
  link: 'parcel',
};

const kinds: DwellingPermit[] = [
  buildingPermit,
  {
    number: 'DP03104421C0102',
    kind: 'priorDeclaration',
    authorizedOn: '2021-04-02',
    nature: 'worksOnExisting',
    createdDwellings: null,
    createdHousingArea: 12,
    createdPremisesArea: null,
    progress: 'authorized',
    link: 'address',
  },
  {
    number: 'PD03104418C0001',
    kind: 'demolition',
    authorizedOn: null,
    nature: null,
    createdDwellings: null,
    createdHousingArea: null,
    createdPremisesArea: null,
    progress: null,
    link: 'parcel',
  },
  {
    number: 'PA03104416C0004',
    kind: 'development',
    authorizedOn: '2016-07-21',
    nature: null,
    createdDwellings: null,
    createdHousingArea: null,
    createdPremisesArea: null,
    progress: 'started',
    link: 'parcel',
  },
];

const many: DwellingPermit[] = Array.from({ length: 8 }, (_, index) => ({
  ...buildingPermit,
  number: `PC03104420C${String(index).padStart(4, '0')}`,
}));

const meta: Meta<typeof BuildingBlock> = {
  component: BuildingBlock,
  globals: { viewport: { value: 'wide', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  args: {
    rnbId: '1K3ZEF251TEQ',
    details: building,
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

export const SinglePermit: Story = { args: { permits: [buildingPermit] } };
export const SinglePermitPhone: Story = {
  ...SinglePermit,
  globals: { viewport: { value: 'phone', isRotated: false } },
};
export const PermitsOfEachKind: Story = { args: { permits: kinds } };

export const MorePermitsThanShown: Story = { args: { permits: many } };

export const NoPermitOnTheParcel: Story = { args: { permits: [] } };

export const NoPermitOnTheParcels: Story = {
  args: { permits: [], parcelCount: 3 },
};

export const UnknownParcel: Story = { args: { permits: [], parcelCount: 0 } };

export const PermitsWithoutBuilding: Story = {
  args: { rnbId: null, details: null, permits: kinds },
};

export const PermitsMissingFromTheBdnb: Story = {
  args: { details: null, permits: kinds },
};

const phone = { viewport: { value: 'phone', isRotated: false } };
export const PermitsOfEachKindPhone: Story = {
  ...PermitsOfEachKind,
  globals: phone,
};
export const MorePermitsThanShownPhone: Story = {
  ...MorePermitsThanShown,
  globals: phone,
};
export const NoPermitOnTheParcelPhone: Story = {
  ...NoPermitOnTheParcel,
  globals: phone,
};
export const NoPermitOnTheParcelsPhone: Story = {
  ...NoPermitOnTheParcels,
  globals: phone,
};
export const UnknownParcelPhone: Story = { ...UnknownParcel, globals: phone };
export const PermitsWithoutBuildingPhone: Story = {
  ...PermitsWithoutBuilding,
  globals: phone,
};
export const PermitsMissingFromTheBdnbPhone: Story = {
  ...PermitsMissingFromTheBdnb,
  globals: phone,
};
