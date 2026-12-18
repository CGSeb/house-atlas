import type {
  BuildingElectricity as Electricity,
  DwellingBuildingDetails,
} from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BuildingElectricity } from './building-electricity';

const electricity: Electricity = {
  years: [
    { year: 2024, meterCount: 26, perDwelling: 1650 },
    { year: 2023, meterCount: 25, perDwelling: 1700 },
    { year: 2021, meterCount: 22, perDwelling: 1810 },
  ],
  diagnosisEstimate: { perDwelling: 2400, diagnosisCount: 5 },
};

const details = (
  change: Partial<Electricity> | null,
  groupBuildingCount = 1,
): DwellingBuildingDetails => ({
  groupBuildingCount,
  usage: 'collectiveHousing',
  constructionYear: 1975,
  wallMaterials: ['concrete'],
  roofMaterials: ['tile'],
  levelCount: 6,
  height: 18,
  dwellingCount: 40,
  renewablePotential: null,
  electricity: change === null ? null : { ...electricity, ...change },
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
});

const meta: Meta<typeof BuildingElectricity> = {
  component: BuildingElectricity,
  parameters: { layout: 'padded' },
  args: { rnbId: 'B27PGXW7RS7W' },
};

export default meta;

type Story = StoryObj<typeof BuildingElectricity>;

export const WithEstimateAndYears: Story = {
  args: { details: details({}) },
};

export const WithoutEstimate: Story = {
  args: { details: details({ diagnosisEstimate: null }) },
};

export const OneYear: Story = {
  args: {
    details: details({
      years: [{ year: 2019, meterCount: 12, perDwelling: 980 }],
    }),
  },
};

export const GroupOfBuildings: Story = {
  args: { details: details({}, 3) },
};

export const InDark: Story = {
  ...WithEstimateAndYears,
  globals: { theme: 'dark' },
};

export const OnAPhone: Story = {
  ...WithEstimateAndYears,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};

export const WithoutBuilding: Story = {
  args: { rnbId: null, details: null },
};

export const UnknownToBdnb: Story = {
  args: { details: null },
};

export const WithoutConsumption: Story = {
  args: { details: details(null) },
};
