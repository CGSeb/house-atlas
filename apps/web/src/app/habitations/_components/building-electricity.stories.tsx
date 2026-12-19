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

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const WITH_ESTIMATE = { details: details({}) };
const WITHOUT_ESTIMATE = {
  details: details({ diagnosisEstimate: null }),
};
const ONE_YEAR = {
  details: details({
    years: [{ year: 2019, meterCount: 1, perDwelling: 980 }],
  }),
};
const GROUP = { details: details({}, 3) };

export const WithEstimateAndYears: Story = {
  args: WITH_ESTIMATE,
  globals: WIDE,
};

export const WithEstimateAndYearsOnAPhone: Story = {
  args: WITH_ESTIMATE,
  globals: PHONE,
};

export const WithoutEstimate: Story = {
  args: WITHOUT_ESTIMATE,
  globals: WIDE,
};

export const WithoutEstimateOnAPhone: Story = {
  args: WITHOUT_ESTIMATE,
  globals: PHONE,
};

export const OneYear: Story = { args: ONE_YEAR, globals: WIDE };

export const OneYearOnAPhone: Story = { args: ONE_YEAR, globals: PHONE };

export const GroupOfBuildings: Story = { args: GROUP, globals: WIDE };

export const GroupOfBuildingsOnAPhone: Story = {
  args: GROUP,
  globals: PHONE,
};

export const WithoutBuilding: Story = {
  args: { rnbId: null, details: null },
  globals: WIDE,
};

export const WithoutBuildingOnAPhone: Story = {
  args: { rnbId: null, details: null },
  globals: PHONE,
};

export const UnknownToBdnb: Story = {
  args: { details: null },
  globals: WIDE,
};

export const UnknownToBdnbOnAPhone: Story = {
  args: { details: null },
  globals: PHONE,
};

export const WithoutConsumption: Story = {
  args: { details: details(null) },
  globals: WIDE,
};

export const WithoutConsumptionOnAPhone: Story = {
  args: { details: details(null) },
  globals: PHONE,
};
