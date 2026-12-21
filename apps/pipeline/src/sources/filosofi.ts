import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { COMMUNE_CODES } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlList, sqlString } from '../sql.ts';
import type { Source } from './source.ts';

const IRIS_ARCHIVE =
  'https://www.insee.fr/fr/statistiques/fichier/8229323/BASE_TD_FILO_IRIS_2021_DISP_CSV.zip';
const COMMUNES_ARCHIVE =
  'https://www.insee.fr/fr/statistiques/fichier/7756855/indic-struct-distrib-revenu-2021-COMMUNES_csv.zip';
const IRIS_MEMBER = 'BASE_TD_FILO_IRIS_2021_DISP.csv';
const COMMUNES_MEMBER = 'FILO2021_DISP_COM.csv';

const UNPUBLISHED = ['ns', 'nd', 's'] as const;

const markers = UNPUBLISHED.map(sqlString).join(', ');

function amount(column: string): string {
  return `CASE WHEN trim(${column}) IN (${markers}) THEN NULL
    WHEN regexp_full_match(trim(${column}), '[0-9]+')
      AND try_cast(trim(${column}) AS INTEGER) > 0
    THEN try_cast(trim(${column}) AS INTEGER) END`;
}

function published(column: string): string {
  return `(trim(${column}) IN (${markers})
    OR (regexp_full_match(trim(${column}), '[0-9]+')
      AND try_cast(trim(${column}) AS INTEGER) > 0))`;
}

interface SourceSpec {
  file: string;
  code: string;
  values: readonly [string, string, string];
  territory: string;
  kind: string;
}

function sourceRows(source: SourceSpec): string {
  const [first, median, third] = source.values;
  return `SELECT ${sqlString(source.kind)} AS kind, trim(${source.code}) AS code,
    ${amount(first)} AS q1, ${amount(median)} AS med, ${amount(third)} AS q3,
    CASE WHEN ${published(first)} AND ${published(median)} AND ${published(third)}
      THEN true ELSE false END AS values_ok
  FROM read_csv(${sqlString(source.file)}, delim = ';', header = true, all_varchar = true)
  WHERE ${source.territory}`;
}

function zones(irisFile: string, comFile: string): string {
  const codes = sqlList(COMMUNE_CODES);
  return `WITH raw AS (
    ${sourceRows({ file: irisFile, code: 'IRIS', values: ['DISP_Q121', 'DISP_MED21', 'DISP_Q321'], territory: `list_contains(${codes}, left(trim(IRIS), 5))`, kind: 'iris' })}
    UNION ALL
    ${sourceRows({ file: comFile, code: 'CODGEO', values: ['Q121', 'Q221', 'Q321'], territory: `list_contains(${codes}, trim(CODGEO))`, kind: 'com' })}
  ), zones AS (
    SELECT code, min(kind) AS kind, count(*) AS lines,
      min(q1) AS q1, min(med) AS med, min(q3) AS q3,
      bool_and(values_ok) AS values_ok,
      bool_and((q1 IS NULL OR med IS NULL OR q1 <= med)
        AND (med IS NULL OR q3 IS NULL OR med <= q3)
        AND (q1 IS NULL OR q3 IS NULL OR q1 <= q3)) AS ordered
    FROM raw GROUP BY code
  )`;
}

function query(irisFile: string, comFile: string): string {
  return `${zones(irisFile, comFile)}
  SELECT area_code, first_quartile, median, third_quartile FROM (
    SELECT code AS area_code, q1 AS first_quartile, med AS median,
      q3 AS third_quartile
    FROM zones WHERE lines = 1 AND values_ok AND ordered
    UNION ALL
    SELECT z.code || '0000', z.q1, z.med, z.q3
    FROM zones z
    WHERE z.lines = 1 AND z.values_ok AND z.ordered AND z.kind = 'com'
      AND NOT EXISTS (
        SELECT 1 FROM raw WHERE raw.kind = 'iris'
          AND left(raw.code, 5) = z.code
      )
  ) stored ORDER BY area_code`;
}

function warnings(irisFile: string, comFile: string): string {
  return `${zones(irisFile, comFile)}
  SELECT 'filosofi: unusable living standard row "' || code || '"' AS message
  FROM zones WHERE NOT (lines = 1 AND values_ok AND ordered)
  ORDER BY code`;
}

function member(archive: string, name: string): Buffer {
  const entries = unzipSync(readFileSync(archive), {
    filter: (entry) => entry.name === name,
  });
  const file = entries[name];
  if (file === undefined) throw new Error(`Missing ${name}`);
  return Buffer.from(file.buffer, file.byteOffset, file.byteLength);
}

export const filosofi: Source = {
  id: 'filosofi',
  origin: 'https://www.insee.fr/fr/statistiques/8229323',
  download: async (directory) => {
    const files: string[] = [];
    const archives = [
      [IRIS_ARCHIVE, 'filosofi-iris.zip', IRIS_MEMBER],
      [COMMUNES_ARCHIVE, 'filosofi-communes.zip', COMMUNES_MEMBER],
    ] as const;
    for (const [url, archive, name] of archives) {
      const zip = join(directory, archive);
      await keepRawFile(zip, () => fetchBytes(url));
      const file = join(directory, name);
      await keepRawFile(file, async () => member(zip, name));
      files.push(file);
    }
    return files;
  },
  outputs: ([irisFile = '', comFile = '']) => [
    {
      table: 'living_standard',
      query: query(irisFile, comFile),
      warnings: warnings(irisFile, comFile),
    },
  ],
};
