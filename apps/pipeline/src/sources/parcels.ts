import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { z } from 'zod';
import { COMMUNE_CODES, DEPARTMENT } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { featureCollection, keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson } from '../sql.ts';
import type { Source } from './source.ts';

const BASE =
  'https://cadastre.data.gouv.fr/data/etalab-cadastre/latest/geojson/communes';

const ParcelsSchema = featureCollection(
  z.object({
    id: z.string(),
    commune: z.string(),
    contenance: z.number().nullish(),
  }),
);

async function downloadParcels(code: string): Promise<string | undefined> {
  const url = `${BASE}/${DEPARTMENT}/${code}/cadastre-${code}-parcelles.json.gz`;
  const body = await fetchBytes(url);
  if (body === undefined) {
    return undefined;
  }
  const parsed: unknown = JSON.parse(gunzipSync(body).toString('utf8'));
  const rows = ParcelsSchema.parse(parsed).features.map(
    ({ properties, geometry }) => ({
      id: properties.id,
      commune_code: properties.commune,
      area: properties.contenance ?? null,
      geojson: JSON.stringify(geometry),
    }),
  );
  return toNdjson(rows);
}

export const parcels: Source = {
  id: 'parcels',
  origin: BASE,
  download: async (directory) => {
    const files: string[] = [];
    for (const code of COMMUNE_CODES) {
      const file = join(directory, `parcels-${code}.ndjson`);
      await keepRawFile(file, () => downloadParcels(code));
      files.push(file);
    }
    return files;
  },
  outputs: (files) => [
    {
      table: 'parcel',
      query: `
        SELECT id, commune_code, area::INTEGER AS area, geojson
        FROM (${files
          .map(
            (file) =>
              `SELECT * FROM ${readNdjson(file, {
                id: 'VARCHAR',
                commune_code: 'VARCHAR',
                area: 'DOUBLE',
                geojson: 'VARCHAR',
              })}`,
          )
          .join(' UNION ALL ')})
        ORDER BY id`,
    },
  ],
};
