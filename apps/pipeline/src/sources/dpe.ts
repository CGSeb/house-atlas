import { basename, join } from 'node:path';
import { z } from 'zod';
import { COMMUNE_CODES } from '../config.ts';
import { fetchAllPages } from '../http.ts';
import { keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson } from '../sql.ts';
import type { Source } from './source.ts';

const DATASETS = 'https://data.ademe.fr/data-fair/api/v1/datasets';

const NEW_PREFIX = 'dpe-neuf';

const KINDS = [
  { dataset: 'dpe03existant', prefix: 'dpe' },
  { dataset: 'dpe02neuf', prefix: NEW_PREFIX },
] as const;

const COLUMNS = {
  numero_dpe: 'VARCHAR',
  numero_dpe_remplace: 'VARCHAR',
  date_etablissement_dpe: 'VARCHAR',
  etiquette_dpe: 'VARCHAR',
  etiquette_ges: 'VARCHAR',
  type_batiment: 'VARCHAR',
  annee_construction: 'VARCHAR',
  surface_habitable_logement: 'VARCHAR',
  identifiant_ban: 'VARCHAR',
  id_rnb: 'VARCHAR',
  code_insee_ban: 'VARCHAR',
};

const LineSchema = z.record(z.string(), z.unknown());

const STREET_ONLY_BAN_ID = '^[0-9AB]{5}_[^_]+$';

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
            select: Object.keys(COLUMNS).join(','),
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
        query: `
          WITH diagnosis AS (${rows})
          SELECT numero_dpe AS id, code_insee_ban AS commune_code,
            date_etablissement_dpe AS issued_on,
            etiquette_dpe AS energy_label, etiquette_ges AS climate_label,
            type_batiment AS building_type,
            TRY_CAST(TRY_CAST(annee_construction AS DOUBLE) AS INTEGER) AS construction_year,
            TRY_CAST(surface_habitable_logement AS DOUBLE) AS living_area,
            CASE WHEN NOT (is_new AND regexp_matches(identifiant_ban, '${STREET_ONLY_BAN_ID}'))
              THEN identifiant_ban END AS address_id,
            id_rnb AS rnb_id, is_new
          FROM diagnosis
          WHERE numero_dpe NOT IN (
            SELECT numero_dpe_remplace FROM diagnosis
            WHERE numero_dpe_remplace IS NOT NULL
          )
          QUALIFY row_number() OVER (PARTITION BY numero_dpe ORDER BY numero_dpe) = 1
          ORDER BY id`,
      },
    ];
  },
};
