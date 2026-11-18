import { join } from 'node:path';
import { z } from 'zod';
import { COMMUNE_CODES } from '../config.ts';
import { fetchAllPages } from '../http.ts';
import { keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson } from '../sql.ts';
import type { Source } from './source.ts';

const API =
  'https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines';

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

export const dpe: Source = {
  id: 'dpe',
  origin: API,
  download: async (directory) => {
    const files: string[] = [];
    for (const code of COMMUNE_CODES) {
      const file = join(directory, `dpe-${code}.ndjson`);
      await keepRawFile(file, async () => {
        const query = new URLSearchParams({
          qs: `code_insee_ban:"${code}"`,
          size: '1000',
          select: Object.keys(COLUMNS).join(','),
        });
        return toNdjson(await fetchAllPages(`${API}?${query}`, LineSchema));
      });
      files.push(file);
    }
    return files;
  },
  outputs: (files) => {
    const rows = files
      .map((file) => `SELECT * FROM ${readNdjson(file, COLUMNS)}`)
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
            identifiant_ban AS address_id, id_rnb AS rnb_id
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
