import {
  BOOLEAN,
  type CodedColumns,
  type Nomenclature,
  coded,
  trimmed,
  unknownValuesQuery,
} from './nomenclature.ts';

const DISTANCE: Nomenclature = {
  codes: {
    'raccordé au reseau de chaleur': 'connected',
    'inferieure à 100m': 'under100m',
    'entre 100 et 200m': 'from100To200m',
    'entre 200 et 400m': 'from200To400m',
    'supérieur à 400m': 'over400m',
  },
  blanks: [],
  unknown: null,
};

const HEAT_NETWORK_COLUMNS: CodedColumns = {
  indicateur_distance_au_reseau: DISTANCE,
  reseau_en_construction: BOOLEAN,
  perimetre_developpement_prioritaire: BOOLEAN,
};

const COLD_NETWORK_PREFIX = 'rfu';

export const heatNetworkRows = (rows: string): string => `
  SELECT * FROM (${rows}) h
  WHERE NOT starts_with(coalesce(${trimmed('h.id_reseau_bdnb')}, ''), '${COLD_NETWORK_PREFIX}')`;

export const heatNetworkSelect = (alias: string): string =>
  [
    `${coded(`${alias}.indicateur_distance_au_reseau`, DISTANCE)} AS heat_network_distance`,
    `CAST(${coded(`${alias}.reseau_en_construction`, BOOLEAN)} AS BOOLEAN) AS heat_network_planned`,
    `CAST(${coded(`${alias}.perimetre_developpement_prioritaire`, BOOLEAN)} AS BOOLEAN) AS in_heat_network_priority_area`,
  ].join(',\n    ');

export const heatNetworkWarnings = (rows: string): string =>
  unknownValuesQuery('bdnb', heatNetworkRows(rows), HEAT_NETWORK_COLUMNS);
