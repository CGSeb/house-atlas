import type { DiagnosisDetails } from '@house-atlas/shared';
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
  parameters: { layout: 'padded' },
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

export const OfTheDwelling: Story = {
  args: {
    diagnosis: {
      scope: 'address',
      issuedOn: '2023-04-18',
      energyLabel: 'D',
      climateLabel: 'D',
      buildingType: 'maison',
      livingArea: 79.3,
      isNew: false,
      othersAtAddress: 0,
      details,
    },
  },
};

export const WithHeatingAndInsulation: Story = {
  args: {
    diagnosis: {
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
          floor: null,
          windows: 'good',
        },
        heating: { energy: 'gas', system: null },
        hotWaterEnergy: 'electricity',
        ventilation: 'mechanicalSingleFlow',
        airConditioning: false,
        summerComfort: 'average',
        primaryEnergyPerSquareMeter: 187,
        annualCost: 1520,
      },
    },
  },
};

export const WithHeatingAndInsulationInDark: Story = {
  ...WithHeatingAndInsulation,
  globals: { theme: 'dark' },
};

export const AmongOthersAtTheAddress: Story = {
  args: {
    diagnosis: {
      scope: 'address',
      issuedOn: '2025-10-28',
      energyLabel: 'C',
      climateLabel: 'C',
      buildingType: 'appartement',
      livingArea: 64.2,
      isNew: false,
      othersAtAddress: 2,
      details,
    },
  },
};

export const NewBuilding: Story = {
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

export const OfTheBuilding: Story = {
  args: {
    constructionYear: null,
    diagnosis: {
      scope: 'building',
      issuedOn: '2022-02-03',
      energyLabel: 'E',
      climateLabel: null,
      buildingType: null,
      livingArea: null,
      isNew: false,
      othersAtAddress: 0,
      details,
    },
  },
};

export const WithoutDiagnosis: Story = {
  args: { diagnosis: null, constructionYear: null },
};

export const InDark: Story = { ...OfTheDwelling, globals: { theme: 'dark' } };

export const OnAPhone: Story = {
  ...OfTheDwelling,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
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
  details,
} as const;

export const OfAnApartmentBuilding: Story = {
  args: {
    constructionYear: 1750,
    diagnosis: {
      ...latestApartmentDiagnosis,
      buildingType: 'appartement',
      othersAtAddress: 7,
    },
    collective: {
      buildingDiagnosis: null,
      apartmentAreas: { min: 62, max: 223, count: 6 },
      apartmentLabels,
      latestApartmentDiagnosis,
    },
  },
};

export const OfAnApartmentBuildingWithItsDpe: Story = {
  args: {
    ...OfAnApartmentBuilding.args,
    collective: {
      buildingDiagnosis: {
        issuedOn: '2026-01-08',
        energyLabel: 'D',
        climateLabel: 'C',
        details,
      },
      apartmentAreas: { min: 62, max: 223, count: 6 },
      apartmentLabels,
      latestApartmentDiagnosis,
    },
  },
};

export const OfAnApartmentBuildingInDark: Story = {
  ...OfAnApartmentBuildingWithItsDpe,
  globals: { theme: 'dark' },
};
