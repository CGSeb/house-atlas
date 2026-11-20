import { join } from 'node:path';
import { COMMUNE_CODES } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlList, sqlString } from '../sql.ts';
import type { Source } from './source.ts';

const DATASET =
  'https://static.data.gouv.fr/resources/carte-des-loyers-indicateurs-de-loyers-dannonce-par-commune-en-2025';

const FILES = [
  {
    propertyType: 'apartment',
    url: `${DATASET}/20251211-145010/pred-app-mef-dhup.csv`,
  },
  {
    propertyType: 'house',
    url: `${DATASET}/20251211-145039/pred-mai-mef-dhup.csv`,
  },
] as const;

const fileName = (url: string): string => url.slice(url.lastIndexOf('/') + 1);

async function fetchAsUtf8(url: string): Promise<string | undefined> {
  const bytes = await fetchBytes(url);
  return bytes === undefined
    ? undefined
    : new TextDecoder('windows-1252').decode(bytes);
}

const decimal = (column: string): string =>
  `CAST(replace("${column}", ',', '.') AS DOUBLE)`;

function rentRows(file: string, propertyType: string): string {
  return `
    SELECT "INSEE_C" AS commune_code, ${sqlString(propertyType)} AS property_type,
      ${decimal('loypredm2')} AS rent_per_sqm,
      ${decimal('lwr.IPm2')} AS lower_per_sqm,
      ${decimal('upr.IPm2')} AS upper_per_sqm,
      "TYPPRED" AS scale,
      CAST("nbobs_com" AS INTEGER) AS listings,
      ${decimal('R2_adj')} AS adjusted_r2
    FROM read_csv(${sqlString(file)}, delim = ';', quote = '"', header = true,
      all_varchar = true)
    WHERE list_contains(${sqlList(COMMUNE_CODES)}, "INSEE_C")`;
}

export const rentMap: Source = {
  id: 'rent-map',
  origin: DATASET,
  download: async (directory) => {
    const files = [];
    for (const { url } of FILES) {
      const file = join(directory, fileName(url));
      await keepRawFile(file, () => fetchAsUtf8(url));
      files.push(file);
    }
    return files;
  },
  outputs: (files) => [
    {
      table: 'commune_rent',
      query: `${FILES.map(({ propertyType }, index) =>
        rentRows(files[index] ?? '', propertyType),
      ).join(' UNION ALL ')}
        ORDER BY commune_code, property_type`,
    },
  ],
};
