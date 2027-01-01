import { sqlList } from '../sql.ts';
import {
  type CodedColumns,
  type Nomenclature,
  coded as codedBy,
  trimmed,
  unknownValuesQuery as unknownValuesOf,
} from './nomenclature.ts';

const NOT_ASSIGNED = 'Non affecté';

const QUALITY_CODES = ['insufficient', 'average', 'good', 'veryGood'] as const;

const QUALITY: Nomenclature = {
  codes: {
    insuffisante: 'insufficient',
    moyenne: 'average',
    bonne: 'good',
    'très bonne': 'veryGood',
  },
  blanks: [],
  unknown: null,
};

const ENERGY: Nomenclature = {
  codes: {
    Électricité: 'electricity',
    "Électricité d'origine renouvelable utilisée dans le bâtiment":
      'electricity',
    'Gaz naturel': 'gas',
    'Réseau de Chauffage urbain': 'heatNetwork',
    'Bois – Bûches': 'wood',
    'Bois – Granulés (pellets) ou briquettes': 'wood',
    'Bois – Plaquettes forestières': 'wood',
    'Bois – Plaquettes d’industrie': 'wood',
    'Fioul domestique': 'fuelOil',
    GPL: 'lpg',
    Propane: 'lpg',
    Butane: 'lpg',
    Charbon: 'other',
    'Réseau de Froid Urbain': 'other',
  },
  blanks: [NOT_ASSIGNED],
  unknown: 'other',
};

const HEATING_SYSTEM: Nomenclature = {
  codes: {
    individuel: 'individual',
    collectif: 'collective',
    'mixte (collectif-individuel)': 'mixed',
  },
  blanks: [],
  unknown: null,
};

const VENTILATION: Nomenclature = {
  codes: {
    'VMC SF': 'mechanicalSingleFlow',
    'VMC Basse pression': 'mechanicalSingleFlow',
    'Ventilation mécanique sur conduit existant': 'mechanicalSingleFlow',
    'VMC DF': 'mechanicalDoubleFlow',
    'Ventilation hybride': 'hybrid',
    'Ventilation naturelle par conduit': 'naturalDuct',
    "Ventilation par entrées d'air hautes et basses": 'airVents',
    'Ventilation par ouverture des fenêtres': 'windowsOnly',
    'Puits climatique': 'other',
  },
  byPrefix: true,
  blanks: [NOT_ASSIGNED],
  unknown: 'other',
};

const SUMMER_COMFORT: Nomenclature = {
  codes: { insuffisant: 'insufficient', moyen: 'average', bon: 'good' },
  blanks: [NOT_ASSIGNED],
  unknown: null,
};

const ROOF_COLUMNS = [
  'qualite_isolation_plancher_haut_comble_perdu',
  'qualite_isolation_plancher_haut_comble_amenage',
  'qualite_isolation_plancher_haut_toit_terrasse',
] as const;

const CODED_COLUMNS: CodedColumns = {
  qualite_isolation_enveloppe: QUALITY,
  qualite_isolation_murs: QUALITY,
  ...Object.fromEntries(ROOF_COLUMNS.map((column) => [column, QUALITY])),
  qualite_isolation_plancher_bas: QUALITY,
  qualite_isolation_menuiseries: QUALITY,
  type_energie_principale_chauffage: ENERGY,
  type_installation_chauffage: HEATING_SYSTEM,
  type_energie_principale_ecs: ENERGY,
  type_ventilation: VENTILATION,
  indicateur_confort_ete: SUMMER_COMFORT,
};

export const DETAIL_COLUMNS = {
  ...Object.fromEntries(
    Object.keys(CODED_COLUMNS).map((column) => [column, 'VARCHAR']),
  ),
  type_energie_climatisation: 'VARCHAR',
  surface_climatisee: 'VARCHAR',
  conso_5_usages_par_m2_ep: 'VARCHAR',
  cout_total_5_usages: 'VARCHAR',
  conso_5_usages_ef: 'VARCHAR',
};

function coded(column: string): string {
  const nomenclature = CODED_COLUMNS[column];
  if (nomenclature === undefined) throw new Error(`No codes for ${column}`);
  return codedBy(column, nomenclature);
}

const qualityRank = (column: string): string =>
  `list_position(${sqlList(QUALITY_CODES)}, ${coded(column)})`;

const worstQuality = (columns: readonly string[]): string =>
  `${sqlList(QUALITY_CODES)}[list_min([${columns.map(qualityRank).join(', ')}])]`;

const number = (column: string): string => `TRY_CAST(${column} AS DOUBLE)`;

const MAX_PRIMARY_ENERGY = 2000;

const plausibleConsumption = `${number('conso_5_usages_par_m2_ep')} > 0
  AND ${number('conso_5_usages_par_m2_ep')} <= ${MAX_PRIMARY_ENERGY}`;

export const DETAILS_SELECT = `
  ${coded('qualite_isolation_enveloppe')} AS insulation_overall,
  ${coded('qualite_isolation_murs')} AS insulation_walls,
  ${worstQuality(ROOF_COLUMNS)} AS insulation_roof,
  ${coded('qualite_isolation_plancher_bas')} AS insulation_floor,
  ${coded('qualite_isolation_menuiseries')} AS insulation_windows,
  ${coded('type_energie_principale_chauffage')} AS heating_energy,
  ${coded('type_installation_chauffage')} AS heating_system,
  ${coded('type_energie_principale_ecs')} AS hot_water_energy,
  ${coded('type_ventilation')} AS ventilation,
  CASE
    WHEN ${number('surface_climatisee')} > 0
      OR nullif(${trimmed('type_energie_climatisation')}, '') IS NOT NULL THEN true
    WHEN is_new THEN NULL
    ELSE false
  END AS air_conditioning,
  ${coded('indicateur_confort_ete')} AS summer_comfort,
  CASE WHEN ${plausibleConsumption}
    THEN ${number('conso_5_usages_par_m2_ep')} END AS primary_energy_per_m2,
  CASE WHEN ${plausibleConsumption} AND ${number('cout_total_5_usages')} > 0
    THEN ${number('cout_total_5_usages')} END AS annual_cost,
  CASE WHEN ${plausibleConsumption} AND ${number('conso_5_usages_ef')} > 0
    THEN ${number('conso_5_usages_ef')} END AS final_energy`;

export const unknownValuesQuery = (rows: string): string =>
  unknownValuesOf('dpe', rows, CODED_COLUMNS);
