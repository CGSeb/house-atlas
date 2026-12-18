import {
  BOOLEAN,
  type CodedColumns,
  coded,
  unknownValuesQuery,
} from './nomenclature.ts';

const FLAGS: Readonly<Record<string, string>> = {
  monument_historique: 'is_historic_monument',
  contrainte_urbanisme_ac1: 'in_monument_surroundings',
  zone_plu_bati_patrimonial: 'has_plan_heritage',
};

const FLAG_COLUMNS: CodedColumns = Object.fromEntries(
  Object.keys(FLAGS).map((column) => [column, BOOLEAN]),
);

const name = (column: string): string =>
  `nullif(trim(regexp_replace(${column}, '\\s+', ' ', 'g')), '')`;

const meters = (column: string): string =>
  `TRY_CAST(trim(${column}) AS DOUBLE)`;

const distance = (column: string): string =>
  `CASE WHEN ${meters(column)} >= 0 THEN TRY_CAST(${meters(column)} AS INTEGER) END`;

export const heritageSelect = (alias: string): string =>
  [
    ...Object.entries(FLAGS).map(
      ([column, stored]) =>
        `CAST(${coded(`${alias}.${column}`, BOOLEAN)} AS BOOLEAN) AS ${stored}`,
    ),
    `${name(`${alias}.denomination_monument_historique`)} AS historic_monument_name`,
    `${distance(`${alias}.distance_monument_historique`)} AS historic_monument_distance`,
  ].join(',\n    ');

export const heritageWarnings = (rows: string): string =>
  unknownValuesQuery('bdnb', rows, FLAG_COLUMNS);
