import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { COMMUNE_CODES } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlList, sqlString } from '../sql.ts';
import type { Source } from './source.ts';

const URL =
  'https://api.insee.fr/melodi/file/DS_RP_LOGEMENT_PRINC_IRIS/DS_RP_LOGEMENT_PRINC_IRIS_2023_CSV_FR';
const MEMBER = 'DS_RP_LOGEMENT_PRINC_IRIS_2023_data.csv';

const dimensions = {
  dwellings: {},
  main_residences: { OCS: 'DW_MAIN' },
  secondary_residences: { OCS: 'DW_SEC_DW_OCC' },
  vacant_dwellings: { OCS: 'DW_VAC' },
  houses: { TDW: '1' },
  apartments: { TDW: '2' },
  other_dwellings: { TDW: '3T6' },
  owners: { OCS: 'DW_MAIN', TSH: '100' },
  unfurnished_private_tenants: { OCS: 'DW_MAIN', TSH: '211' },
  social_tenants: { OCS: 'DW_MAIN', TSH: '221' },
  furnished_tenants: { OCS: 'DW_MAIN', TSH: '212_222' },
  free_occupants: { OCS: 'DW_MAIN', TSH: '300' },
  rooms_1: { OCS: 'DW_MAIN', NOR: 'R1' },
  rooms_2: { OCS: 'DW_MAIN', NOR: 'R2' },
  rooms_3: { OCS: 'DW_MAIN', NOR: 'R3' },
  rooms_4: { OCS: 'DW_MAIN', NOR: 'R4' },
  rooms_5_or_more: { OCS: 'DW_MAIN', NOR: 'R_GE5' },
  built_before_1919: { OCS: 'DW_MAIN', BUILD_END: 'Y_LT1919' },
  built_1919_1945: { OCS: 'DW_MAIN', BUILD_END: 'Y1919T1945' },
  built_1946_1970: { OCS: 'DW_MAIN', BUILD_END: 'Y1946T1970' },
  built_1971_1990: { OCS: 'DW_MAIN', BUILD_END: 'Y1971T1990' },
  built_1991_2005: { OCS: 'DW_MAIN', BUILD_END: 'Y1991T2005' },
  built_2006_2020: { OCS: 'DW_MAIN', BUILD_END: 'Y2006TAAAA' },
};

export const censusColumns = Object.keys(dimensions);

function dimensionCase(column: string, codes: Record<string, string>): string {
  const filter = ['OCS', 'TDW', 'TSH', 'NOR', 'BUILD_END']
    .map((key) => `${key} = ${sqlString(codes[key] ?? '_T')}`)
    .join(' AND ');
  return `WHEN ${filter} THEN ${sqlString(column)}`;
}

function measure(column: string): string {
  const filter = 'metric = ' + sqlString(column);
  return `CASE WHEN count(*) FILTER (${filter}) = 1 THEN max(amount) FILTER (${filter}) END AS ${column}`;
}

function grouped(file: string): string {
  return `WITH observations AS (
SELECT CASE WHEN GEO_OBJECT='COM' THEN GEO || '0000' ELSE GEO END AS iris_code,
LAB_IRIS, CASE WHEN L_STAY='_T' AND NRG_SRC='_T' AND CARS='_T' AND CARPARK='_T' AND UFS='_T'
THEN CASE ${Object.entries(dimensions)
    .map(([name, codes]) => dimensionCase(name, codes))
    .join('\n')} END END AS metric,
CASE WHEN regexp_full_match(OBS_VALUE, '[0-9]+([.][0-9]+)?') THEN OBS_VALUE END AS amount
FROM read_csv(${sqlString(file)}, delim=';', header=true, all_varchar=true)
WHERE RP_MEASURE='DWELLINGS'
AND ((GEO_OBJECT='IRIS' AND length(GEO)=9) OR (GEO_OBJECT='COM' AND length(GEO)=5))
AND list_contains(${sqlList(COMMUNE_CODES)},left(GEO,5))
), housing AS (
SELECT iris_code,
CASE WHEN count(DISTINCT LAB_IRIS) FILTER (metric IS NOT NULL)=1
AND count(*) FILTER (metric IS NOT NULL AND nullif(trim(LAB_IRIS),'') IS NULL)=0
THEN min(LAB_IRIS) FILTER (metric IS NOT NULL) END AS quality_label,
${censusColumns.map(measure).join(',\n')}
FROM observations GROUP BY iris_code)`;
}
const usable = ['quality_label', ...censusColumns]
  .map((name) => name + ' IS NOT NULL')
  .join(' AND ');

export const census: Source = {
  id: 'census',
  origin: URL,
  download: async (directory) => {
    const archive = join(directory, 'census-2023.zip');
    const file = join(directory, MEMBER);
    await keepRawFile(archive, () => fetchBytes(URL));
    await keepRawFile(file, async () => {
      const csv = unzipSync(readFileSync(archive), {
        filter: (entry) => entry.name === MEMBER,
      })[MEMBER];
      if (!csv) throw new Error('Missing census data CSV');
      return Buffer.from(csv.buffer, csv.byteOffset, csv.byteLength);
    });
    return [file];
  },
  outputs: ([file = '']) => [
    {
      table: 'housing_census',
      query: `${grouped(file)} SELECT * FROM housing WHERE ${usable} ORDER BY iris_code`,
      warnings: `${grouped(file)} SELECT 'census: unusable housing row "' || iris_code || '"' AS message FROM housing WHERE NOT (${usable}) ORDER BY iris_code`,
    },
  ],
};
