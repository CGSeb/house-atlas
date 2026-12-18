import { join } from 'node:path';
import { DEPARTMENT } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { parquetFile } from '../manifest.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlList, sqlString } from '../sql.ts';
import type { Source, SourceOutput } from './source.ts';

const BASE_URL = 'https://data.arcep.fr/fixe/maconnexioninternet';
const VINTAGE = '2026_T3';

const FILES = [
  `base_imb/${VINTAGE}/departement/base_imb_${DEPARTMENT}.csv.gz`,
  `eligibilite/${VINTAGE}/departement/actuel_${DEPARTMENT}.csv.gz`,
  `reference/${VINTAGE}/operateur/operateur.csv`,
] as const;

const TECHNOLOGIES: Readonly<Record<string, string>> = {
  FO: 'fibre',
  COAX: 'cable',
  CU: 'copper',
  THDR: 'fastRadio',
  WMX: 'radio',
  '4GF': 'fixed4g',
  SAT: 'satellite',
};

const DOWNLOAD_CLASSES = ['HD05', 'HD3', 'BHD8', 'THD30', 'THD100', 'THD1G'];
const INELIGIBLE = sqlString('INEL');
const SATURATED = ['t', 'true'];
const NOT_SATURATED = ['', 'f'];
const COLLECTING_OPERATORS = ['CCC', 'CCCC'];

export interface ArcepFiles {
  buildings: string;
  eligibility: string;
  operators: string;
}

const readCsv = (file: string): string =>
  `read_csv(${sqlString(file)}, delim = ';', quote = '"', header = true, all_varchar = true)`;

const value = (column: string): string => `coalesce(trim(${column}), '')`;

const technologyCodes = sqlList(Object.keys(TECHNOLOGIES));

const technology = `CASE ${Object.entries(TECHNOLOGIES)
  .map(
    ([code, name]) =>
      `WHEN code_techno = ${sqlString(code)} THEN ${sqlString(name)}`,
  )
  .join(' ')} END`;

const buildings = (addresses: string, file: string): string => `
  SELECT DISTINCT ${value('imb_id')} AS imb_id, ${value('addr_code')} AS address_id
  FROM ${readCsv(file)}
  WHERE ${value('addr_source')} = 'ban'
    AND ${value('addr_code')} IN (SELECT id FROM ${addresses})`;

const relations = (addresses: string, files: ArcepFiles): string => `
  building AS (${buildings(addresses, files.buildings)}),
  known_operator AS (
    SELECT ${value('code')} AS code, min(trim(nom)) AS name
    FROM ${readCsv(files.operators)}
    WHERE ${value('nom')} <> ''
      AND NOT list_contains(${sqlList(COLLECTING_OPERATORS)}, ${value('code')})
    GROUP BY ALL
  ),
  offer AS (
    SELECT b.address_id, b.imb_id,
      ${value('e.code_techno')} AS code_techno,
      ${value('e.classe_debit_descendant')} AS classe_debit_descendant,
      ${value('e.code_operateur')} AS code_operateur,
      ${value('e.saturation')} AS saturation
    FROM ${readCsv(files.eligibility)} e
    JOIN building b ON ${value('e.imb_id')} = b.imb_id
    WHERE ${value('e.classe_debit_descendant')} <> ${INELIGIBLE}
      AND NOT list_contains(${sqlList(SATURATED)}, ${value('e.saturation')})
  )`;

const unknownOperator = `NOT list_contains(${sqlList(COLLECTING_OPERATORS)}, code_operateur)
  AND NOT EXISTS (SELECT 1 FROM known_operator o WHERE o.code = offer.code_operateur)`;

const warnings = (addresses: string, files: ArcepFiles): string => `
  WITH ${relations(addresses, files)},
  unknown_value AS (
    SELECT 'classe_debit_descendant' AS column_name, classe_debit_descendant AS value
    FROM offer WHERE NOT list_contains(${sqlList(DOWNLOAD_CLASSES)}, classe_debit_descendant)
    UNION ALL
    SELECT 'code_operateur', code_operateur FROM offer WHERE ${unknownOperator}
    UNION ALL
    SELECT 'code_techno', code_techno
    FROM offer WHERE NOT list_contains(${technologyCodes}, code_techno)
    UNION ALL
    SELECT 'saturation', saturation
    FROM offer WHERE NOT list_contains(${sqlList(NOT_SATURATED)}, saturation)
  )
  SELECT format('arcep: unknown {} value "{}" ({} rows)', column_name, value, count(*)) AS message
  FROM unknown_value
  GROUP BY column_name, value
  ORDER BY column_name, value`;

const accesses = (addresses: string, files: ArcepFiles): string => `
  WITH ${relations(addresses, files)},
  known AS (
    SELECT f.address_id, f.imb_id, ${technology} AS technology,
      f.classe_debit_descendant AS download_class, o.name AS operator_name
    FROM offer f LEFT JOIN known_operator o ON o.code = f.code_operateur
    WHERE list_contains(${technologyCodes}, f.code_techno)
      AND list_contains(${sqlList(DOWNLOAD_CLASSES)}, f.classe_debit_descendant)
  )
  SELECT address_id, technology,
    CAST(count(DISTINCT imb_id) AS INTEGER) AS building_count,
    arg_max(download_class, list_position(${sqlList(DOWNLOAD_CLASSES)}, download_class)) AS download_class,
    list_sort(list_distinct(list(operator_name))) AS operators
  FROM known
  GROUP BY address_id, technology
  ORDER BY address_id, technology`;

const internetAddresses = (addresses: string, file: string): string => `
  SELECT address_id, CAST(count(DISTINCT imb_id) AS INTEGER) AS building_count
  FROM (${buildings(addresses, file)})
  GROUP BY address_id
  ORDER BY address_id`;

export function internetOutputs(
  addresses: string,
  files: ArcepFiles,
): SourceOutput[] {
  return [
    {
      table: 'internet_address',
      query: internetAddresses(addresses, files.buildings),
    },
    {
      table: 'internet_access',
      query: accesses(addresses, files),
      warnings: warnings(addresses, files),
    },
  ];
}

export const arcep: Source = {
  id: 'arcep',
  origin: `${BASE_URL}/`,
  download: async (directory) => {
    const files: string[] = [];
    for (const path of FILES) {
      const url = `${BASE_URL}/${path}`;
      const file = join(directory, path.split('/').at(-1) ?? path);
      if (!(await keepRawFile(file, () => fetchBytes(url)))) {
        throw new Error(`${url} does not exist`);
      }
      files.push(file);
    }
    return files;
  },
  outputs: ([buildingFile = '', eligibility = '', operators = '']) =>
    internetOutputs(`read_parquet(${sqlString(parquetFile('address'))})`, {
      buildings: buildingFile,
      eligibility,
      operators,
    }),
};
