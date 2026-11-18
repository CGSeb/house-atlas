import { join } from 'node:path';
import { z } from 'zod';
import { COMMUNE_CODES } from '../config.ts';
import { fetchJson } from '../http.ts';
import { featureCollection, keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson } from '../sql.ts';
import type { Source } from './source.ts';

const WFS = 'https://data.geopf.fr/wfs/ows';

const IrisSchema = featureCollection(
  z.object({
    code_iris: z.string(),
    code_insee: z.string(),
    nom_iris: z.string(),
    type_iris: z.string(),
  }),
);

async function downloadIris(): Promise<string> {
  const communes = COMMUNE_CODES.map((code) => `'${code}'`).join(',');
  const query = new URLSearchParams({
    SERVICE: 'WFS',
    VERSION: '2.0.0',
    REQUEST: 'GetFeature',
    TYPENAMES: 'STATISTICALUNITS.IRIS:contours_iris',
    OUTPUTFORMAT: 'application/json',
    SRSNAME: 'EPSG:4326',
    CQL_FILTER: `code_insee IN (${communes})`,
  });
  const { features } = await fetchJson(`${WFS}?${query}`, IrisSchema);
  return toNdjson(
    features.map(({ properties, geometry }) => ({
      code: properties.code_iris,
      commune_code: properties.code_insee,
      name: properties.nom_iris,
      kind: properties.type_iris,
      geojson: JSON.stringify(geometry),
    })),
  );
}

export const iris: Source = {
  id: 'iris',
  origin: WFS,
  download: async (directory) => {
    const file = join(directory, 'iris.ndjson');
    await keepRawFile(file, downloadIris);
    return [file];
  },
  outputs: ([file = '']) => [
    {
      table: 'iris_zone',
      query: `
        SELECT * FROM ${readNdjson(file, {
          code: 'VARCHAR',
          commune_code: 'VARCHAR',
          name: 'VARCHAR',
          kind: 'VARCHAR',
          geojson: 'VARCHAR',
        })}
        ORDER BY code`,
    },
  ],
};
