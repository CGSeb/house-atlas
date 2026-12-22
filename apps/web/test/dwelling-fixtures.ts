import type * as Navigation from 'next/navigation';
import type {
  AddressRisks,
  DiagnosisDetails,
  Dwelling,
  DwellingDiagnosis,
  NearbyServices,
  Neighbourhood,
  NeighbourhoodPrices,
  NeighbourhoodRents,
} from '@house-atlas/shared';
import { vi } from 'vitest';
import {
  balmaRents,
  leChateau,
  leChateauOutline,
  leChateauPrices,
} from './neighbourhood-fixtures';

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof Navigation>()),
  useRouter: () => ({ push: vi.fn<(href: string) => void>() }),
}));

const floreal = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49562,
  latitude: 43.61436,
};

export const emptyDetails: DiagnosisDetails = {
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

export const florealDiagnosis: DwellingDiagnosis = {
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

export const florealDwelling: Dwelling = {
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
    noise: '2026-11-18',
    bpe: '2026-11-19',
    education: '2026-11-20',
    tisseo: '2026-11-18',
  },
  permits: [],
  internet: null,
};

export const gerardPhilipe: Dwelling = {
  ...florealDwelling,
  address: {
    id: '31044_0390_00009',
    label: '9 Rue Gérard Philipe, 31130 Balma',
    rnbId: 'B27PGXW7RS7W',
    longitude: 1.49183,
    latitude: 43.61449,
  },
  diagnosis: {
    ...florealDiagnosis,
    issuedOn: '2025-09-11',
    energyLabel: 'G',
    climateLabel: 'C',
    livingArea: 70.3,
  },
  constructionYear: 1962,
  buildingDetails: {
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
  parcels: [{ id: '31044000CC0070', area: 265 }],
  iris: {
    code: '310440103',
    name: 'Centre Ancien',
    kind: 'housing',
    commune: 'Balma',
  },
};

export const withoutDiagnosis: Dwelling = {
  ...florealDwelling,
  address: {
    id: '31411_0003_00049',
    label: '49 Route des Pyrénées, 31320 Pechbusque',
    rnbId: null,
    longitude: 1.462488,
    latitude: 43.516535,
  },
  diagnosis: null,
  constructionYear: null,
  buildingDetails: null,
  parcels: [],
  iris: {
    code: '314110000',
    name: 'Pechbusque',
    kind: 'wholeCommune',
    commune: 'Pechbusque',
  },
};

export const balmaRisks: AddressRisks = {
  communeCode: '31044',
  clayExposure: 'high',
  seismicZone: 1,
  radonClass: 1,
  noiseExposure: { road: { low: 65, high: 70 }, rail: null },
  naturalRisks: [],
  technologicalRisks: [],
  preventionPlans: [],
  disasters: [],
};

const none = { nearest: null, withinOneKm: 0 };

export const florealServices: NearbyServices = {
  amenities: {
    nursery: none,
    nurserySchool: none,
    elementarySchool: none,
    middleSchool: none,
    highSchool: none,
    generalPractitioner: none,
    pharmacy: none,
    emergency: none,
    bakery: none,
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

export interface SheetAnswers {
  risks?: AddressRisks | Response;
  services?: NearbyServices | Response;
  neighbourhood?: Neighbourhood | Response;
  prices?: NeighbourhoodPrices | Response;
  rents?: NeighbourhoodRents | Response;
  outline?: string | Response;
}

function answer(value: string | object | Response): Response {
  return value instanceof Response ? value : Response.json(value);
}

function neighbourhoodAnswer(
  path: string,
  {
    neighbourhood = leChateau,
    prices = leChateauPrices,
    rents = balmaRents('310440104'),
    outline = leChateauOutline,
  }: SheetAnswers,
): string | object | Response {
  if (path.endsWith('/outline')) return outline;
  if (path.endsWith('/prices')) return prices;
  if (path.endsWith('/rents')) return rents;
  return neighbourhood;
}

export function stubSheetApi(answers: SheetAnswers = {}): void {
  const { risks = balmaRisks, services = florealServices } = answers;
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockImplementation((url) => {
      const path = typeof url === 'string' ? url : '';
      if (path.startsWith('/neighbourhoods/')) {
        return Promise.resolve(answer(neighbourhoodAnswer(path, answers)));
      }
      return Promise.resolve(
        answer(path.endsWith('/risks') ? risks : services),
      );
    }),
  );
}
