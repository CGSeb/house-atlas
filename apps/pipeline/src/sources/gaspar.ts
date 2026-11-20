import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { COMMUNE_CODES } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlList, sqlString } from '../sql.ts';
import type { Source } from './source.ts';

const URL = 'https://files.georisques.fr/GASPAR/gaspar.zip';

const FILES = ['ddrm_risq', 'pprn', 'pprt', 'pprm', 'catnat'] as const;

const readCsv = (file: string): string =>
  `read_csv(${sqlString(file)}, delim = ';', quote = '"', header = true, all_varchar = true)`;

const inTerritory = (column: string): string =>
  `list_contains(${sqlList(COMMUNE_CODES)}, ${column})`;

const listedRisks = (file: string): string => `
  WITH risk AS (
    SELECT cod_commune AS commune_code, trim(num_risque) AS code,
      trim(lib_risque) AS label
    FROM ${readCsv(file)}
  ),
  nomenclature AS (
    SELECT code, min(label) AS label FROM risk
    WHERE length(code) = 2 OR code = 'AUTRE'
    GROUP BY code
  ),
  listed AS (
    SELECT DISTINCT commune_code, code, label,
      CASE WHEN length(code) = 3 THEN left(code, 2) ELSE code END AS family_code
    FROM risk WHERE ${inTerritory('commune_code')}
  )
  SELECT DISTINCT l.commune_code, l.family_code AS code,
    coalesce(n.label, l.family_code) AS label, l.family_code
  FROM listed l LEFT JOIN nomenclature n ON n.code = l.family_code
  UNION ALL
  SELECT commune_code, code, label, family_code FROM listed
  WHERE code <> family_code
  ORDER BY commune_code, code`;

const planRows = (file: string, kind: string): string => `
  SELECT "CODE INSEE COMMUNE" AS commune_code,
    "CODE PROCEDURE" AS procedure_code, ${sqlString(kind)} AS kind,
    "LIBELLE PROCEDURE" AS name, nullif(trim("LIBELLE RISQUE 2"), '') AS risk,
    "LIBELLE ETAT" AS state, TRY_CAST("APPROBATION" AS DATE) AS approved_on
  FROM ${readCsv(file)}
  WHERE ${inTerritory('"CODE INSEE COMMUNE"')}`;

const preventionPlans = (
  plans: readonly [file: string, kind: string][],
): string => `
  WITH plan AS (${plans
    .map(([file, kind]) => planRows(file, kind))
    .join(' UNION ALL ')})
  SELECT commune_code, procedure_code, any_value(kind) AS kind,
    regexp_replace(trim(any_value(name)), '\\s+', ' ', 'g') AS name,
    list_sort(list_distinct(list(risk) FILTER (WHERE risk IS NOT NULL))) AS risks,
    CASE WHEN bool_or(state = 'Opposable') THEN 'Opposable' ELSE 'Prescrit' END AS state,
    max(approved_on) AS approved_on
  FROM plan
  WHERE state IN ('Opposable', 'Prescrit')
  GROUP BY commune_code, procedure_code
  ORDER BY commune_code, procedure_code`;

const disasterOrders = (file: string): string => `
  SELECT code_commune AS commune_code, id_gaspar AS order_id,
    num_risque_jo AS type_code,
    any_value(upper(left(trim(lib_risque_jo), 1)) || lower(substr(trim(lib_risque_jo), 2))) AS type_label,
    min(TRY_CAST(left(date_publication_jo, 10) AS DATE)) AS published_on
  FROM ${readCsv(file)}
  WHERE ${inTerritory('code_commune')}
  GROUP BY code_commune, id_gaspar, num_risque_jo
  ORDER BY commune_code, published_on, order_id, type_code`;

function unzipFile(archive: Uint8Array, prefix: string): Buffer {
  const files = Object.values(
    unzipSync(archive, { filter: ({ name }) => name.startsWith(prefix) }),
  );
  const [file] = files;
  if (file === undefined || files.length > 1) {
    throw new Error(`Expected one ${prefix} file in the GASPAR archive`);
  }
  return Buffer.from(file);
}

export const gaspar: Source = {
  id: 'gaspar',
  origin: URL,
  download: async (directory) => {
    const archive = join(directory, 'gaspar.zip');
    if (!(await keepRawFile(archive, () => fetchBytes(URL)))) {
      throw new Error(`${URL} does not exist`);
    }
    const files: string[] = [];
    for (const name of FILES) {
      const file = join(directory, `${name}.csv`);
      await keepRawFile(file, () =>
        Promise.resolve(unzipFile(readFileSync(archive), `${name}_gaspar`)),
      );
      files.push(file);
    }
    return files;
  },
  outputs: ([risks = '', pprn = '', pprt = '', pprm = '', catnat = '']) => [
    { table: 'commune_listed_risk', query: listedRisks(risks) },
    {
      table: 'prevention_plan',
      query: preventionPlans([
        [pprn, 'natural'],
        [pprt, 'technological'],
        [pprm, 'mining'],
      ]),
    },
    { table: 'natural_disaster_order', query: disasterOrders(catnat) },
  ],
};
