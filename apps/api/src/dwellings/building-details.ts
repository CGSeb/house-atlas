import type {
  DwellingBuildingDetails,
  DwellingCondominium,
} from '@house-atlas/shared';
import {
  type HeatNetworkRecord,
  buildingHeatNetwork,
} from './building-heat-network.js';
import { type HeritageRecord, buildingHeritage } from './building-heritage.js';
import {
  type SocialHousingRecord,
  buildingSocialHousing,
} from './building-social-housing.js';
import {
  type RenewableRecord,
  renewablePotential,
} from './renewable-potential.js';

type WallMaterial = DwellingBuildingDetails['wallMaterials'][number];
type RoofMaterial = DwellingBuildingDetails['roofMaterials'][number];

const USAGES: Record<string, NonNullable<DwellingBuildingDetails['usage']>> = {
  'Résidentiel individuel': 'individualHousing',
  'Résidentiel collectif': 'collectiveHousing',
  'Tertiaire & Autres': 'tertiary',
  Secondaire: 'industrial',
  Dépendance: 'outbuilding',
};

const WALL_MATERIALS: Record<string, WallMaterial> = {
  AGGLOMERE: 'agglomerate',
  BETON: 'concrete',
  BOIS: 'wood',
  BRIQUES: 'brick',
  MEULIERE: 'millstone',
  PIERRE: 'stone',
  AUTRES: 'other',
};

const ROOF_MATERIALS: Record<string, RoofMaterial> = {
  ARDOISES: 'slate',
  BETON: 'concrete',
  TUILES: 'tile',
  'ZINC ALUMINIUM': 'zincAluminium',
  AUTRES: 'other',
};

const PERIODS: Record<
  string,
  NonNullable<DwellingCondominium['constructionPeriod']>
> = {
  AVANT_1949: 'before1949',
  DE_1949_A_1960: 'from1949To1960',
  DE_1961_A_1974: 'from1961To1974',
  DE_1975_A_1993: 'from1975To1993',
  DE_1994_A_2000: 'from1994To2000',
  DE_2001_A_2010: 'from2001To2010',
  A_COMPTER_DE_2011: 'since2011',
};

const MANAGER_TYPES: Record<
  string,
  NonNullable<DwellingCondominium['managerType']>
> = {
  professionnel: 'professional',
  bénévole: 'volunteer',
};

const MANDATES: Record<string, NonNullable<DwellingCondominium['mandate']>> = {
  'Mandat en cours': 'current',
  'Pas de mandat en cours': 'none',
  'Mandat expiré sans successeur déclaré': 'expiredWithoutSuccessor',
  'Mandat expiré avec successeur déclaré': 'expiredWithSuccessor',
};

export interface BuildingRecord
  extends
    RenewableRecord,
    HeritageRecord,
    SocialHousingRecord,
    HeatNetworkRecord {
  groupBuildingCount: number;
  usage: string | null;
  constructionYear: number | null;
  wallMaterials: string | null;
  roofMaterials: string | null;
  levelCount: number | null;
  height: number | null;
  dwellingCount: number | null;
}

export interface CondominiumRecord {
  id: string;
  name: string | null;
  lotCount: number | null;
  dwellingLotCount: number | null;
  parkingLotCount: number | null;
  constructionPeriod: string | null;
  managerType: string | null;
  mandate: string | null;
}

const known = <T>(labels: Record<string, T>, code: string | null): T | null =>
  code === null ? null : (labels[code] ?? null);

function materials<T>(labels: Record<string, T>, codes: string | null): T[] {
  return (codes ?? '')
    .split(' - ')
    .map((code) => known(labels, code.trim()))
    .filter((material) => material !== null);
}

const positiveOrNull = (value: number | null): number | null =>
  value !== null && value > 0 ? value : null;

const MIN_HEIGHT_PER_LEVEL = 1.5;

function plausibleHeight(
  height: number | null,
  levelCount: number | null,
): number | null {
  const positive = positiveOrNull(height);
  if (positive === null || levelCount === null || levelCount <= 0) {
    return positive;
  }
  return positive / levelCount < MIN_HEIGHT_PER_LEVEL ? null : positive;
}

export function buildingDetails(
  record: BuildingRecord,
): Omit<DwellingBuildingDetails, 'electricity'> {
  return {
    groupBuildingCount: record.groupBuildingCount,
    usage: known(USAGES, record.usage),
    constructionYear: record.constructionYear,
    wallMaterials: materials(WALL_MATERIALS, record.wallMaterials),
    roofMaterials: materials(ROOF_MATERIALS, record.roofMaterials),
    levelCount: positiveOrNull(record.levelCount),
    height: plausibleHeight(record.height, record.levelCount),
    dwellingCount: record.dwellingCount,
    renewablePotential: renewablePotential(record),
    heritage: buildingHeritage(record),
    socialHousing: buildingSocialHousing(record),
    heatNetwork: buildingHeatNetwork(record),
  };
}

export function condominium(record: CondominiumRecord): DwellingCondominium {
  return {
    ...record,
    constructionPeriod: known(PERIODS, record.constructionPeriod),
    managerType: known(MANAGER_TYPES, record.managerType),
    mandate: known(MANDATES, record.mandate),
  };
}
