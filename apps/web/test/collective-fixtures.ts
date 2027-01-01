import type {
  AddressRisks,
  Dwelling,
  DwellingCollective,
} from '@house-atlas/shared';
import { balmaRisks, emptyDetails, florealDwelling } from './dwelling-fixtures';

const noLabels = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 };

export const labelCounts = (
  counts: Partial<DwellingCollective['apartmentLabels']['energy']>,
): DwellingCollective['apartmentLabels']['energy'] => ({
  ...noLabels,
  ...counts,
});

export const alsaceCollective: DwellingCollective = {
  buildingDiagnosis: null,
  apartmentAreas: { min: 62, max: 223, count: 6 },
  apartmentLabels: {
    total: 6,
    energy: labelCounts({ C: 2, D: 3, E: 1 }),
    climate: labelCounts({ B: 1, C: 4, D: 1 }),
  },
  latestApartmentDiagnosis: {
    issuedOn: '2026-06-25',
    energyLabel: 'D',
    climateLabel: 'C',
    livingArea: 105.3,
    isNew: false,
    scope: 'address',
    details: emptyDetails,
  },
};

export const alsaceLorraine: Dwelling = {
  ...florealDwelling,
  address: {
    id: '31555_0224_00043',
    label: '43 Rue d’Alsace-Lorraine, 31000 Toulouse',
    rnbId: 'TLS43ALSACE1',
    longitude: 1.44523,
    latitude: 43.60345,
  },
  diagnosis: {
    scope: 'address',
    issuedOn: '2026-06-25',
    energyLabel: 'D',
    climateLabel: 'C',
    buildingType: 'appartement',
    livingArea: 105.3,
    isNew: false,
    othersAtAddress: 7,
    details: emptyDetails,
  },
  constructionYear: 1750,
  buildingDetails: {
    groupBuildingCount: 1,
    usage: 'collectiveHousing',
    constructionYear: 1750,
    wallMaterials: ['brick'],
    roofMaterials: ['tile'],
    levelCount: 5,
    height: 18,
    dwellingCount: 24,
    renewablePotential: null,
    electricity: null,
    heritage: null,
    socialHousing: null,
    heatNetwork: null,
  },
  collective: alsaceCollective,
  parcels: [],
  iris: {
    code: '315550101',
    name: 'Saint-Rome',
    kind: 'housing',
    commune: 'Toulouse',
  },
};

export const withCollective = (
  collective: Partial<DwellingCollective>,
  dwelling: Partial<Dwelling> = {},
): Dwelling => ({
  ...alsaceLorraine,
  ...dwelling,
  collective: { ...alsaceCollective, ...collective },
});

export const quietRisks: AddressRisks = {
  ...balmaRisks,
  clayExposure: null,
  radonClass: 1,
  seismicZone: 1,
};
