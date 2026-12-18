import { trimmed } from './nomenclature.ts';
import type { SourceOutput } from './source.ts';

const MIN_INTENSITY = 0;
const MAX_INTENSITY = 15;
const AREA_CODE = '^([0-9]{2}|2A|2B)[0-9]{5}$';

const areaCode = trimmed('code_grand_iris');
const intensity = `TRY_CAST(${trimmed('intensite_icu')} AS DOUBLE)`;

const usable = `regexp_full_match(coalesce(${areaCode}, ''), '${AREA_CODE}')
    AND ${intensity} BETWEEN ${MIN_INTENSITY} AND ${MAX_INTENSITY}`;

const heatIslandRows = (areas: string): string => `
  SELECT ${areaCode} AS area_code, ${intensity} AS intensity
  FROM ${areas}
  WHERE ${usable}
  ORDER BY area_code`;

const heatIslandWarnings = (areas: string): string => `
  SELECT format('bdnb: unusable heat island row "{}" "{}"',
    coalesce(code_grand_iris, ''), coalesce(intensite_icu, '')) AS message
  FROM ${areas}
  WHERE NOT coalesce(${usable}, false)
  ORDER BY message`;

export const heatIslandOutput = (areas: string): SourceOutput => ({
  table: 'heat_island',
  query: heatIslandRows(areas),
  warnings: heatIslandWarnings(areas),
});
