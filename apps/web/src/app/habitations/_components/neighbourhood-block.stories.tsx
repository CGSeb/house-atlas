import {
  CONSTRUCTION_PERIODS,
  type DwellingIris,
  ENERGY_LABELS,
  type Neighbourhood,
  type NeighbourhoodPrices,
  type NeighbourhoodRents,
  type RentEstimate,
} from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { BlockSource } from '../_lib/sheet-sources';
import type { NeighbourhoodBlockState } from '../_lib/use-neighbourhood-block';
import { NeighbourhoodBlock } from './neighbourhood-block';

const OUTLINE =
  'M 167435 -5405490 L 167088 -5405611 166681 -5405810 166588 -5405830 166328 -5405813 166261 -5405983 166261 -5406126 166163 -5406496 166195 -5406523 166375 -5407128 166106 -5407121 165890 -5407283 166228 -5407414 166445 -5407561 166589 -5407580 166775 -5407424 167039 -5407066 167459 -5406735 167592 -5406948 167664 -5406995 168336 -5406990 168194 -5406753 168064 -5406474 168059 -5406418 168117 -5406370 167976 -5406165 167908 -5405908 167758 -5405752 167506 -5405569 Z';

const energy = (values: number[]): Neighbourhood['energyLabels'] => ({
  diagnoses: values.reduce((sum, value) => sum + value, 0),
  counts: ENERGY_LABELS.map((label, index) => ({
    label,
    count: values[index] ?? 0,
  })),
});

const periods = (values: number[]): Neighbourhood['constructionPeriods'] => ({
  diagnoses: values.reduce((sum, value) => sum + value, 0),
  counts: CONSTRUCTION_PERIODS.map((period, index) => ({
    ...period,
    count: values[index] ?? 0,
  })),
});

const CHATEAU: Neighbourhood = {
  code: '310440104',
  name: 'Le Château',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 1123,
  energyLabels: energy([31, 160, 282, 75, 27, 3, 3]),
  housing: { status: 'missing' },
  constructionPeriods: periods([13, 13, 91, 78, 191]),
  heatIsland: null,
  livingStandard: {
    median: 30550,
    middleHalf: { from: 21710, to: 40530 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

const PECHBUSQUE: Neighbourhood = {
  code: '314110000',
  name: 'Pechbusque',
  kind: 'wholeCommune',
  communeCode: '31411',
  communeName: 'Pechbusque',
  buildings: 634,
  energyLabels: energy([11, 8, 18, 33, 10, 5, 1]),
  housing: { status: 'missing' },
  constructionPeriods: periods([4, 11, 16, 7, 9]),
  heatIsland: null,
  livingStandard: {
    median: 36660,
    middleHalf: null,
    communeMedian: null,
    franceMedian: 23080,
  },
};

const CHATEAU_IRIS: DwellingIris = {
  code: '310440104',
  name: 'Le Château',
  kind: 'housing',
  commune: 'Balma',
};

const PECHBUSQUE_IRIS: DwellingIris = {
  code: '314110000',
  name: 'Pechbusque',
  kind: 'wholeCommune',
  commune: 'Pechbusque',
};

const CHATEAU_PRICES: NeighbourhoodPrices = {
  code: '310440104',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3960, sales: 65 },
      years: [],
    },
    {
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3380, sales: 145 },
      years: [],
    },
  ],
};

const FEW_SALES_PRICES: NeighbourhoodPrices = {
  code: '310440104',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    { propertyType: 'house', price: null, years: [] },
    { propertyType: 'apartment', price: null, years: [] },
  ],
};

const PECHBUSQUE_PRICES: NeighbourhoodPrices = {
  code: '314110000',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3490, sales: 21 },
      years: [],
    },
    { propertyType: 'apartment', price: null, years: [] },
  ],
};

const estimate = (rentPerSqm: number): RentEstimate => ({
  rentPerSqm,
  lowerPerSqm: rentPerSqm / 1.15,
  upperPerSqm: rentPerSqm * 1.15,
  scale: 'commune',
  reliability: 'reliable',
});

const CHATEAU_RENTS: NeighbourhoodRents = {
  code: '310440104',
  communeCode: '31044',
  propertyTypes: [
    { propertyType: 'apartment', estimate: estimate(13.5) },
    { propertyType: 'house', estimate: estimate(14.9) },
  ],
  retrievedOn: '2026-11-20',
};

const WITHOUT_RENT_ESTIMATE: NeighbourhoodRents = {
  code: '314110000',
  communeCode: '31411',
  propertyTypes: [
    { propertyType: 'apartment', estimate: null },
    { propertyType: 'house', estimate: null },
  ],
  retrievedOn: '2026-11-20',
};

const SOURCE: BlockSource = {
  title: 'Sources',
  name: 'DVF (DGFiP), ANIL, DPE – ADEME, BDNB (CSTB)',
  date: '18/11/2026',
  details: [
    'DVF (Demandes de valeurs foncières), DGFiP',
    'Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (carte des loyers 2025, ministère du Logement)',
    'DPE – ADEME',
    'BDNB (CSTB), projet de recherche Sat4BDNB (2022-2024)',
  ],
};

const state = (
  overrides: Partial<NeighbourhoodBlockState>,
): NeighbourhoodBlockState => ({
  neighbourhood: { status: 'ready', data: CHATEAU },
  prices: { status: 'ready', data: CHATEAU_PRICES },
  rents: { status: 'ready', data: CHATEAU_RENTS },
  outline: { status: 'ready', data: OUTLINE },
  ...overrides,
});

const meta: Meta<typeof NeighbourhoodBlock> = {
  component: NeighbourhoodBlock,
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'wide', isRotated: false } },
  args: { iris: CHATEAU_IRIS, state: state({}), source: SOURCE },
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodBlock>;

const PHONE = { viewport: { value: 'phone', isRotated: false } };
const phone = (story: Story): Story => ({ ...story, globals: PHONE });

export const Ready: Story = { args: { state: state({}) } };
export const ReadyPhone: Story = phone(Ready);

export const FewSales: Story = {
  args: {
    state: state({ prices: { status: 'ready', data: FEW_SALES_PRICES } }),
  },
};
export const FewSalesPhone: Story = phone(FewSales);

export const PricesLoading: Story = {
  args: { state: state({ prices: { status: 'loading' } }) },
};
export const PricesLoadingPhone: Story = phone(PricesLoading);

export const PricesError: Story = {
  args: { state: state({ prices: { status: 'error' } }) },
};
export const PricesErrorPhone: Story = phone(PricesError);

export const NoDiagnosis: Story = {
  args: {
    state: state({
      neighbourhood: {
        status: 'ready',
        data: {
          ...CHATEAU,
          energyLabels: energy([0, 0, 0, 0, 0, 0, 0]),
          constructionPeriods: periods([0, 0, 0, 0, 0]),
        },
      },
    }),
  },
};
export const NoDiagnosisPhone: Story = phone(NoDiagnosis);

export const LabelsError: Story = {
  args: { state: state({ neighbourhood: { status: 'error' } }) },
};
export const LabelsErrorPhone: Story = phone(LabelsError);

export const HeatIsland: Story = {
  args: {
    state: state({
      neighbourhood: {
        status: 'ready',
        data: { ...CHATEAU, heatIsland: { intensity: 7.5, level: 'high' } },
      },
    }),
  },
};
export const HeatIslandPhone: Story = phone(HeatIsland);

export const WholeCommune: Story = {
  args: {
    iris: PECHBUSQUE_IRIS,
    state: state({
      neighbourhood: { status: 'ready', data: PECHBUSQUE },
      prices: { status: 'ready', data: PECHBUSQUE_PRICES },
      rents: { status: 'ready', data: WITHOUT_RENT_ESTIMATE },
    }),
  },
};
export const WholeCommunePhone: Story = phone(WholeCommune);

export const NoOutline: Story = {
  args: { state: state({ outline: { status: 'error' } }) },
};
export const NoOutlinePhone: Story = phone(NoOutline);
