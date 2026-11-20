import type {
  DwellingBuildingDetails,
  DwellingCondominium,
} from '@house-atlas/shared';

type Usage = NonNullable<DwellingBuildingDetails['usage']>;
type WallMaterial = DwellingBuildingDetails['wallMaterials'][number];
type RoofMaterial = DwellingBuildingDetails['roofMaterials'][number];
type Period = NonNullable<DwellingCondominium['constructionPeriod']>;
type Mandate = NonNullable<DwellingCondominium['mandate']>;

export const MISSING_BUILDING = {
  bdnb: 'Aucune donnée de la BDNB pour ce bâtiment',
  usage: 'Usage non renseigné',
  material: 'Matériau non renseigné',
  levels: 'Nombre de niveaux non renseigné',
  height: 'Hauteur non renseignée',
  dwellings: 'Nombre de logements non renseigné',
  name: 'Nom non renseigné',
  lots: 'Nombre de lots non renseigné',
  period: 'Période de construction non renseignée',
  managerType: 'Type de syndic non renseigné',
  mandate: 'Mandat non renseigné',
} as const;

const USAGES: Record<Usage, string> = {
  individualHousing: 'habitat individuel',
  collectiveHousing: 'habitat collectif',
  tertiary: 'bureaux, commerces ou services',
  industrial: 'activité industrielle',
  outbuilding: 'dépendance (garage, abri…)',
};

const WALL_MATERIALS: Record<WallMaterial, string> = {
  agglomerate: 'aggloméré (parpaings)',
  concrete: 'béton',
  wood: 'bois',
  brick: 'briques',
  millstone: 'meulière',
  stone: 'pierre',
  other: 'autre matériau',
};

const ROOF_MATERIALS: Record<RoofMaterial, string> = {
  slate: 'ardoises',
  concrete: 'béton',
  tile: 'tuiles',
  zincAluminium: 'zinc ou aluminium',
  other: 'autre matériau',
};

const PERIODS: Record<Period, string> = {
  before1949: 'avant 1949',
  from1949To1960: 'de 1949 à 1960',
  from1961To1974: 'de 1961 à 1974',
  from1975To1993: 'de 1975 à 1993',
  from1994To2000: 'de 1994 à 2000',
  from2001To2010: 'de 2001 à 2010',
  since2011: 'depuis 2011',
};

const MANDATES: Record<Mandate, string> = {
  current: 'Mandat en cours',
  none: 'Pas de mandat en cours',
  expiredWithoutSuccessor: 'Mandat expiré sans successeur déclaré',
  expiredWithSuccessor: 'Mandat expiré avec successeur déclaré',
};

const MANAGER_TYPES = {
  professional: 'syndic professionnel',
  volunteer: 'syndic bénévole',
} as const;

const wholeNumber = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

const plural = (count: number, one: string, many: string): string =>
  `${wholeNumber.format(count)} ${count > 1 ? many : one}`;

function joinedWithAnd(words: readonly string[]): string {
  const last = words.at(-1) ?? '';
  return words.length > 1
    ? `${words.slice(0, -1).join(', ')} et ${last}`
    : last;
}

export function usageLabel(usage: DwellingBuildingDetails['usage']): string {
  return usage === null ? MISSING_BUILDING.usage : USAGES[usage];
}

export function wallMaterialsLabel(materials: readonly WallMaterial[]): string {
  return materials.length === 0
    ? MISSING_BUILDING.material
    : joinedWithAnd(materials.map((material) => WALL_MATERIALS[material]));
}

export function roofMaterialsLabel(materials: readonly RoofMaterial[]): string {
  return materials.length === 0
    ? MISSING_BUILDING.material
    : joinedWithAnd(materials.map((material) => ROOF_MATERIALS[material]));
}

export function levelsLabel(levels: number | null): string {
  if (levels === null) return MISSING_BUILDING.levels;
  if (levels === 1) return '1 niveau (plain-pied)';
  const floors = plural(levels - 1, 'étage', 'étages');
  return `${levels} niveaux (rez-de-chaussée + ${floors})`;
}

export function heightLabel(height: number | null): string {
  const meters = height === null ? 0 : Math.round(height);
  return meters < 1 ? MISSING_BUILDING.height : `environ ${meters} m`;
}

export function dwellingsLabel(dwellings: number | null): string {
  if (dwellings === null) return MISSING_BUILDING.dwellings;
  if (dwellings === 0) return 'Aucun logement recensé';
  return plural(dwellings, 'logement', 'logements');
}

export function attachedBuildingsLabel(count: number): string {
  return `Ces informations portent sur un ensemble de ${count} bâtiments accolés.`;
}

export function lotsLabel({
  lotCount,
  dwellingLotCount,
  parkingLotCount,
}: DwellingCondominium): string {
  if (lotCount === null) return MISSING_BUILDING.lots;
  const lots = plural(lotCount, 'lot', 'lots');
  if (dwellingLotCount === null || parkingLotCount === null) return lots;
  return `${lots}, dont ${wholeNumber.format(dwellingLotCount)} d’habitation et ${wholeNumber.format(parkingLotCount)} de stationnement`;
}

export function periodLabel(
  period: DwellingCondominium['constructionPeriod'],
): string {
  return period === null ? MISSING_BUILDING.period : PERIODS[period];
}

export function managerTypeLabel(
  managerType: DwellingCondominium['managerType'],
): string {
  return managerType === null
    ? MISSING_BUILDING.managerType
    : MANAGER_TYPES[managerType];
}

export function mandateLabel(mandate: DwellingCondominium['mandate']): string {
  return mandate === null ? MISSING_BUILDING.mandate : MANDATES[mandate];
}
