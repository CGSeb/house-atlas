import { BOOLEAN, coded, unknownValuesQuery } from './nomenclature.ts';

const MIN_SOCIAL_DWELLINGS = 2;

const count = (alias: string): string =>
  `TRY_CAST(trim(${alias}.nb_log) AS DOUBLE)`;

export const keptSocialHousing = (alias: string): string =>
  `${count(alias)} >= ${MIN_SOCIAL_DWELLINGS}`;

const whenKept = (alias: string, value: string): string =>
  `CASE WHEN ${keptSocialHousing(alias)} THEN ${value} END`;

export const socialHousingSelect = (alias: string): string =>
  [
    `${whenKept(alias, `CAST(floor(${count(alias)} + 0.5) AS INTEGER)`)} AS social_dwelling_count`,
    `${whenKept(alias, `CAST(${coded(`${alias}.accessible_pmr`, BOOLEAN)} AS BOOLEAN)`)} AS has_accessible_social_dwelling`,
  ].join(',\n    ');

export const socialHousingWarnings = (rows: string): string =>
  unknownValuesQuery('bdnb', rows, { accessible_pmr: BOOLEAN });
