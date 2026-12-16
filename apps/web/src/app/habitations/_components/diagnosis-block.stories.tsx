import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DiagnosisBlock } from './diagnosis-block';

const meta: Meta<typeof DiagnosisBlock> = {
  component: DiagnosisBlock,
  parameters: { layout: 'padded' },
  args: {
    constructionYear: 2000,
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
    },
  },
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
