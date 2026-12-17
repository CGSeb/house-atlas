import { basename, join } from 'node:path';
import { z } from 'zod';
import { COMMUNE_CODES } from '../config.ts';
import { fetchAllPages } from '../http.ts';
import { parquetFile } from '../manifest.ts';
import { keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson, sqlString } from '../sql.ts';
import {
  DETAILS_SELECT,
  DETAIL_COLUMNS,
  unknownValuesQuery,
} from './dpe-details.ts';
import type { Source } from './source.ts';

const DATASETS = 'https://data.ademe.fr/data-fair/api/v1/datasets';

const NEW_PREFIX = 'dpe-neuf';

const KINDS = [
  { dataset: 'dpe03existant', prefix: 'dpe', unpublished: [] },
  {
    dataset: 'dpe02neuf',
    prefix: NEW_PREFIX,
    unpublished: [
      'qualite_isolation_plancher_haut_comble_perdu',
      'qualite_isolation_plancher_haut_toit_terrasse',
      'type_energie_climatisation',
    ],
  },
] as const;

const COLUMNS: Record<string, string> = {
  numero_dpe: 'VARCHAR',
  numero_dpe_remplace: 'VARCHAR',
  date_etablissement_dpe: 'VARCHAR',
  etiquette_dpe: 'VARCHAR',
  etiquette_ges: 'VARCHAR',
  type_batiment: 'VARCHAR',
  annee_construction: 'VARCHAR',
  surface_habitable_logement: 'VARCHAR',
  identifiant_ban: 'VARCHAR',
  adresse_brut: 'VARCHAR',
  id_rnb: 'VARCHAR',
  code_insee_ban: 'VARCHAR',
  numero_dpe_immeuble_associe: 'VARCHAR',
  ...DETAIL_COLUMNS,
};

type Dataset = (typeof KINDS)[number]['dataset'];

export function requestedColumns(dataset: Dataset): string[] {
  const unpublished: readonly string[] =
    KINDS.find((kind) => kind.dataset === dataset)?.unpublished ?? [];
  return Object.keys(COLUMNS).filter((column) => !unpublished.includes(column));
}

const LineSchema = z.record(z.string(), z.unknown());

const STREET_ONLY_BAN_ID = '^[0-9AB]{5}_[^_]+$';

const TYPED_NUMBER = sqlString(
  '(?i)^\\s*(\\d{1,5})(?:\\s*(bis|ter|quater|[a-z]))?(?:[^a-z0-9]|$)',
);

const MIN_STREET_WORD_LENGTH = 4;
const LONG_STREET_WORD_LENGTH = 8;

export function typedAddressKey(typed: string): string {
  const part = (group: number): string =>
    `regexp_extract(${typed}, ${TYPED_NUMBER}, ${group})`;
  return `CASE WHEN regexp_matches(${typed}, ${TYPED_NUMBER})
    THEN lpad(CAST(TRY_CAST(${part(1)} AS INTEGER) AS VARCHAR), 5, '0')
      || coalesce('_' || nullif(lower(${part(2)}), ''), '') END`;
}

const words = (text: string): string =>
  `list_filter(string_split_regex(lower(strip_accents(coalesce(${text}, ''))), '[^a-z0-9]+'), lambda word: word <> '')`;

export function typedAddressNamesStreet(typed: string, street: string): string {
  return `len(list_filter(
    list_filter(${words(street)}[2:], lambda word: length(word) >= ${MIN_STREET_WORD_LENGTH}),
    lambda word: len(list_filter(${words(typed)}, lambda typed_word:
      levenshtein(word, typed_word) <= CASE WHEN length(word) >= ${LONG_STREET_WORD_LENGTH} THEN 2 ELSE 1 END)) > 0
  )) > 0`;
}

export function energyDiagnosisQuery(rows: string, addresses: string): string {
  return `
WITH diagnosis AS (
  SELECT *, is_new AND regexp_matches(identifiant_ban, '${STREET_ONLY_BAN_ID}') AS street_only
  FROM (${rows})
),
address AS (SELECT id, street FROM ${addresses})
SELECT numero_dpe AS id, code_insee_ban AS commune_code,
  date_etablissement_dpe AS issued_on,
  etiquette_dpe AS energy_label, etiquette_ges AS climate_label,
  type_batiment AS building_type,
  TRY_CAST(TRY_CAST(annee_construction AS DOUBLE) AS INTEGER) AS construction_year,
  TRY_CAST(surface_habitable_logement AS DOUBLE) AS living_area,
  CASE WHEN street_only IS NOT TRUE THEN identifiant_ban ELSE typed.id END AS address_id,
  id_rnb AS rnb_id, is_new,
  nullif(trim(numero_dpe_immeuble_associe), '') AS building_diagnosis_id,
  ${DETAILS_SELECT}
FROM diagnosis
LEFT JOIN address typed ON street_only
  AND typed.id = identifiant_ban || '_' || ${typedAddressKey('adresse_brut')}
  AND ${typedAddressNamesStreet('adresse_brut', 'typed.street')}
WHERE numero_dpe NOT IN (
  SELECT numero_dpe_remplace FROM diagnosis
  WHERE numero_dpe_remplace IS NOT NULL
)
QUALIFY row_number() OVER (PARTITION BY numero_dpe ORDER BY numero_dpe) = 1
ORDER BY id`;
}

const rawFile = (directory: string, prefix: string, code: string): string =>
  join(directory, `${prefix}-${code}.ndjson`);

export const dpe: Source = {
  id: 'dpe',
  origin: DATASETS,
  download: async (directory) => {
    const files: string[] = [];
    for (const { dataset, prefix } of KINDS) {
      for (const code of COMMUNE_CODES) {
        const file = rawFile(directory, prefix, code);
        await keepRawFile(file, async () => {
          const query = new URLSearchParams({
            qs: `code_insee_ban:"${code}"`,
            size: '1000',
            select: requestedColumns(dataset).join(','),
          });
          const url = `${DATASETS}/${dataset}/lines?${query}`;
          return toNdjson(await fetchAllPages(url, LineSchema));
        });
        files.push(file);
      }
    }
    return files;
  },
  outputs: (files) => {
    const isNew = (file: string): boolean =>
      basename(file).startsWith(`${NEW_PREFIX}-`);
    const rows = files
      .map(
        (file) =>
          `SELECT *, ${isNew(file)} AS is_new FROM ${readNdjson(file, COLUMNS)}`,
      )
      .join(' UNION ALL ');
    return [
      {
        table: 'energy_diagnosis',
        query: energyDiagnosisQuery(
          rows,
          `read_parquet(${sqlString(parquetFile('address'))})`,
        ),
        warnings: unknownValuesQuery(rows),
      },
    ];
  },
};
