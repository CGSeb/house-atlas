import { join } from 'node:path';
import { z } from 'zod';
import { COMMUNE_CODES } from '../config.ts';
import { fetchJson } from '../http.ts';
import { keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson } from '../sql.ts';
import type { Source } from './source.ts';

const API = 'https://www.georisques.gouv.fr/api/v1';

const answer = <T>(item: z.ZodType<T>) => z.object({ data: z.array(item) });

const SeismicSchema = answer(z.object({ code_zone: z.string() }));
const RadonSchema = answer(z.object({ classe_potentiel: z.string() }));

const classOf = (value: string | undefined): number | null =>
  value === undefined || value.trim() === '' ? null : Number(value);

async function downloadZoning(): Promise<string> {
  const rows = [];
  for (const code of COMMUNE_CODES) {
    const query = new URLSearchParams({ code_insee: code });
    const seismic = await fetchJson(
      `${API}/zonage_sismique?${query}`,
      SeismicSchema,
    );
    const radon = await fetchJson(`${API}/radon?${query}`, RadonSchema);
    rows.push({
      commune_code: code,
      seismic_zone: classOf(seismic.data[0]?.code_zone),
      radon_class: classOf(radon.data[0]?.classe_potentiel),
    });
  }
  return toNdjson(rows);
}

export const hazardZoning: Source = {
  id: 'hazard-zoning',
  origin: API,
  download: async (directory) => {
    const file = join(directory, 'zoning.ndjson');
    await keepRawFile(file, downloadZoning);
    return [file];
  },
  outputs: ([file = '']) => [
    {
      table: 'commune_hazard',
      query: `
        SELECT * FROM ${readNdjson(file, {
          commune_code: 'VARCHAR',
          seismic_zone: 'INTEGER',
          radon_class: 'INTEGER',
        })}
        ORDER BY commune_code`,
    },
  ],
};
