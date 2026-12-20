import type {
  DiagnosisDetails,
  DwellingBuildingDetails,
} from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DiagnosisBlock } from './diagnosis-block';

const details: DiagnosisDetails = {
  insulation: {
    overall: null,
    walls: null,
    roof: null,
    floor: null,
    windows: null,
  },
  heating: { energy: null, system: null },
  hotWaterEnergy: null,
  ventilation: null,
  airConditioning: null,
  summerComfort: null,
  primaryEnergyPerSquareMeter: null,
  annualCost: null,
};

const meta: Meta<typeof DiagnosisBlock> = {
  component: DiagnosisBlock,
  parameters: { layout: 'fullscreen' },
  args: {
    constructionYear: 2000,
    rnbId: null,
    buildingDetails: null,
    source: {
      title: 'Source',
      name: 'DPE – ADEME',
      date: '18/11/2026',
      details: ['DPE – ADEME, données récupérées le 18/11/2026'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof DiagnosisBlock>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const house = {
  scope: 'address',
  issuedOn: '2023-04-18',
  energyLabel: 'D',
  climateLabel: 'D',
  buildingType: 'maison',
  livingArea: 79.3,
  isNew: false,
  othersAtAddress: 0,
  details: {
    insulation: {
      overall: 'average',
      walls: 'insufficient',
      roof: 'veryGood',
      floor: 'average',
      windows: 'good',
    },
    heating: { energy: 'gas', system: null },
    hotWaterEnergy: 'gas',
    ventilation: 'mechanicalSingleFlow',
    airConditioning: false,
    summerComfort: 'average',
    primaryEnergyPerSquareMeter: 187,
    annualCost: 1520,
  },
} as const;

export const CompleteHouseWide: Story = {
  globals: WIDE,
  args: { diagnosis: house },
};

export const CompleteHousePhone: Story = {
  ...CompleteHouseWide,
  globals: PHONE,
};

export const AlmostEmptyWide: Story = {
  globals: WIDE,
  args: {
    constructionYear: null,
    diagnosis: {
      ...house,
      climateLabel: null,
      buildingType: null,
      livingArea: null,
      details,
    },
  },
};

export const AlmostEmptyPhone: Story = { ...AlmostEmptyWide, globals: PHONE };

export const OfTheBuildingWide: Story = {
  globals: WIDE,
  args: {
    diagnosis: { ...house, scope: 'building', issuedOn: '2022-02-03' },
  },
};

export const OfTheBuildingPhone: Story = {
  ...OfTheBuildingWide,
  globals: PHONE,
};

export const NewDwellingWide: Story = {
  globals: WIDE,
  args: {
    constructionYear: 2024,
    diagnosis: {
      scope: 'address',
      issuedOn: '2024-05-24',
      energyLabel: 'C',
      climateLabel: 'C',
      buildingType: 'appartement',
      livingArea: 43,
      isNew: true,
      othersAtAddress: 24,
      details,
    },
  },
};

export const NewDwellingPhone: Story = { ...NewDwellingWide, globals: PHONE };

export const UndatedWide: Story = {
  globals: WIDE,
  args: { diagnosis: { ...house, issuedOn: null } },
};

export const UndatedPhone: Story = { ...UndatedWide, globals: PHONE };

export const WithoutDiagnosisWide: Story = {
  globals: WIDE,
  args: { diagnosis: null, constructionYear: null },
};

export const WithoutDiagnosisPhone: Story = {
  ...WithoutDiagnosisWide,
  globals: PHONE,
};

const apartmentLabels = {
  total: 6,
  energy: { A: 0, B: 0, C: 2, D: 3, E: 1, F: 0, G: 0 },
  climate: { A: 0, B: 1, C: 4, D: 1, E: 0, F: 0, G: 0 },
};

const latestApartmentDiagnosis = {
  issuedOn: '2026-06-25',
  energyLabel: 'D',
  climateLabel: 'C',
  livingArea: 105.3,
  isNew: false,
  scope: 'address',
  details: house.details,
} as const;

const buildingDiagnosis = {
  issuedOn: '2026-01-08',
  energyLabel: 'D',
  climateLabel: 'C',
  details: { ...house.details, annualCost: 25000 },
};

const apartmentBuilding = {
  constructionYear: 1750,
  diagnosis: {
    ...latestApartmentDiagnosis,
    buildingType: 'appartement',
    othersAtAddress: 7,
  },
} as const;

export const ApartmentsOnlyWide: Story = {
  globals: WIDE,
  args: {
    ...apartmentBuilding,
    collective: {
      buildingDiagnosis: null,
      apartmentAreas: { min: 62, max: 223, count: 6 },
      apartmentLabels,
      latestApartmentDiagnosis,
    },
  },
};

export const ApartmentsOnlyPhone: Story = {
  ...ApartmentsOnlyWide,
  globals: PHONE,
};

export const BuildingDpeOnlyWide: Story = {
  globals: WIDE,
  args: {
    ...apartmentBuilding,
    collective: {
      buildingDiagnosis,
      apartmentAreas: null,
      apartmentLabels: {
        total: 0,
        energy: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 },
        climate: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 },
      },
      latestApartmentDiagnosis: null,
    },
  },
};

export const BuildingDpeOnlyPhone: Story = {
  ...BuildingDpeOnlyWide,
  globals: PHONE,
};

export const BuildingDpeAndApartmentsWide: Story = {
  globals: WIDE,
  args: {
    ...apartmentBuilding,
    collective: {
      buildingDiagnosis,
      apartmentAreas: { min: 62, max: 223, count: 6 },
      apartmentLabels,
      latestApartmentDiagnosis,
    },
  },
};

export const BuildingDpeAndApartmentsPhone: Story = {
  ...BuildingDpeAndApartmentsWide,
  globals: PHONE,
};

const buildingDetails: DwellingBuildingDetails = {
  groupBuildingCount: 1,
  usage: 'collectiveHousing',
  constructionYear: 1970,
  wallMaterials: [],
  roofMaterials: [],
  levelCount: 5,
  height: null,
  dwellingCount: 30,
  renewablePotential: null,
  electricity: null,
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
};

function apartmentsStory(
  dwellingCount: number,
  total: number,
  energy: typeof apartmentLabels.energy,
): Story {
  return {
    globals: WIDE,
    args: {
      ...apartmentBuilding,
      buildingDetails: { ...buildingDetails, dwellingCount },
      collective: {
        buildingDiagnosis: null,
        latestApartmentDiagnosis,
        apartmentAreas: null,
        apartmentLabels: {
          total,
          energy,
          climate: { A: 0, B: 0, C: total, D: 0, E: 0, F: 0, G: 0 },
        },
      },
    },
  };
}

export const ThirtyWide = apartmentsStory(30, 3, {
  A: 0,
  B: 0,
  C: 0,
  D: 1,
  E: 0,
  F: 2,
  G: 0,
});
export const ThirtyPhone: Story = { ...ThirtyWide, globals: PHONE };
export const LargeWide = apartmentsStory(120, 90, {
  A: 1,
  B: 0,
  C: 0,
  D: 59,
  E: 0,
  F: 30,
  G: 0,
});
export const LargePhone: Story = { ...LargeWide, globals: PHONE };
export const UnlabelledWide = apartmentsStory(1, 1, {
  A: 0,
  B: 0,
  C: 0,
  D: 0,
  E: 0,
  F: 0,
  G: 0,
});
export const UnlabelledPhone: Story = { ...UnlabelledWide, globals: PHONE };
