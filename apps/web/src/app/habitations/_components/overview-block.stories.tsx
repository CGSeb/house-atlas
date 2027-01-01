import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type {
  Dwelling,
  DwellingDiagnosis,
  AddressRisks,
  NearbyServices,
  NeighbourhoodPrices,
} from '@house-atlas/shared';
import { OverviewBlock } from './overview-block';
const floreal = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49562,
  latitude: 43.61436,
};

const florealDiagnosis: DwellingDiagnosis = {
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
};

const florealDwelling: Dwelling = {
  address: floreal,
  diagnosis: florealDiagnosis,
  constructionYear: 2000,
  buildingDetails: {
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
  condominium: null,
  collective: null,
  parcels: [{ id: '31044000CB0555', area: 3021 }],
  iris: {
    code: '310440104',
    name: 'Le Château',
    kind: 'housing',
    commune: 'Balma',
  },
  retrievedOn: {
    ban: '2026-11-18',
    rnb: '2026-11-18',
    bdnb: '2026-11-18',
    rnic: '2026-11-18',
    dpe: '2026-11-18',
    parcels: '2026-11-18',
    iris: '2026-11-18',
    clay: '2026-11-18',
    'hazard-zoning': '2026-11-18',
    gaspar: '2026-11-18',
    bpe: '2026-11-19',
    education: '2026-11-20',
    tisseo: '2026-11-18',
  },
  permits: [],
  internet: null,
};

const balmaRisks: AddressRisks = {
  communeCode: '31044',
  clayExposure: 'high',
  seismicZone: 1,
  radonClass: 1,
  noiseExposure: { road: null, rail: null },
  naturalRisks: [],
  technologicalRisks: [],
  preventionPlans: [],
  disasters: [],
};

const none = { nearest: null, withinOneKm: 0 };

const florealServices: NearbyServices = {
  amenities: {
    nursery: none,
    nurserySchool: none,
    elementarySchool: none,
    middleSchool: none,
    highSchool: none,
    generalPractitioner: {
      nearest: { distance: 240, name: null, sector: null },
      withinOneKm: 1,
    },
    pharmacy: none,
    emergency: none,
    bakery: {
      nearest: { distance: 490, name: null, sector: null },
      withinOneKm: 1,
    },
    grocery: none,
    postOffice: none,
    trainStation: none,
  },
  stop: {
    id: 'stop_area:SA_1210',
    name: 'Mapad',
    distance: 233,
    lines: [{ mode: 'bus', name: '72' }],
  },
  station: null,
};

const leChateauPrices: NeighbourhoodPrices = {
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
const letters = { A: 0, B: 0, C: 0, D: 1, E: 0, F: 2, G: 0 };
const building: Dwelling = {
  ...florealDwelling,
  diagnosis: null,
  buildingDetails: florealDwelling.buildingDetails && {
    ...florealDwelling.buildingDetails,
    usage: 'collectiveHousing',
    groupBuildingCount: 1,
    dwellingCount: 30,
    levelCount: 5,
    height: 16,
  },
  collective: {
    buildingDiagnosis: null,
    apartmentLabels: { total: 3, energy: letters, climate: letters },
    apartmentAreas: { count: 3, min: 67, max: 69 },
    latestApartmentDiagnosis: null,
  },
};
const withoutDiagnosis: Dwelling = {
  ...florealDwelling,
  address: { ...floreal, rnbId: null },
  diagnosis: null,
  constructionYear: null,
  buildingDetails: null,
  iris: null,
};
const meta: Meta<typeof OverviewBlock> = {
  component: OverviewBlock,
  parameters: { layout: 'fullscreen' },
};
export default meta;
function story(
  dwelling: Dwelling,
  value: 'wide' | 'phone',
  risks: AddressRisks = balmaRisks,
): StoryObj<typeof OverviewBlock> {
  return {
    globals: { viewport: { value, isRotated: false } },
    args: {
      dwelling,
      risks: {
        status: 'ready',
        risks:
          dwelling === withoutDiagnosis
            ? { ...balmaRisks, clayExposure: null }
            : risks,
      },
      services: {
        status: 'ready',
        services:
          dwelling === withoutDiagnosis
            ? { ...florealServices, stop: null }
            : florealServices,
      },
      prices: { status: 'ready', data: leChateauPrices },
    },
  };
}
const office: Dwelling = {
  ...florealDwelling,
  diagnosis: null,
  buildingDetails: florealDwelling.buildingDetails && {
    ...florealDwelling.buildingDetails,
    usage: 'tertiary',
  },
};

const alertedRisks: AddressRisks = {
  ...balmaRisks,
  radonClass: 3,
  seismicZone: 4,
};
const gDwelling: Dwelling = {
  ...florealDwelling,
  diagnosis: { ...florealDiagnosis, energyLabel: 'G' },
};

export const House = story(florealDwelling, 'wide');
export const Alerts = story(gDwelling, 'wide', alertedRisks);
export const AlertsPhone = story(gDwelling, 'phone', alertedRisks);
export const HousePhone = story(florealDwelling, 'phone');
export const Building = story(building, 'wide');
export const BuildingPhone = story(building, 'phone');
export const Offices = story(office, 'wide');
export const OfficesPhone = story(office, 'phone');
export const Empty = story(withoutDiagnosis, 'wide');
export const EmptyPhone = story(withoutDiagnosis, 'phone');
