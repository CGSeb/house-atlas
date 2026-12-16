import type {
  AddressRisks,
  Dwelling,
  DwellingDiagnosis,
  NearbyServices,
} from '@house-atlas/shared';
import { vi } from 'vitest';

export const floreal = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49562,
  latitude: 43.61436,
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
  },
  condominium: null,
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
};

export const withoutDiagnosis: Dwelling = {
  ...florealDwelling,
  address: {
    ...floreal,
    id: '31044_0329_00002',
    label: '2 Rue Floréal, 31130 Balma',
    rnbId: null,
  },
  diagnosis: null,
  constructionYear: null,
  buildingDetails: null,
  parcels: [],
  iris: null,
};

export const balmaRisks: AddressRisks = {
  communeCode: '31044',
  clayExposure: 'high',
  seismicZone: 1,
  radonClass: 1,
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
}

function answer(value: object | Response): Response {
  return value instanceof Response ? value : Response.json(value);
}

export function stubSheetApi({
  risks = balmaRisks,
  services = florealServices,
}: SheetAnswers = {}): void {
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockImplementation((url) => {
      const path = typeof url === 'string' ? url : '';
      return Promise.resolve(
        answer(path.endsWith('/risks') ? risks : services),
      );
    }),
  );
}
