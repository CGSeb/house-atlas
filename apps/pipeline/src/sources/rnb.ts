import { join } from 'node:path';
import { z } from 'zod';
import { COMMUNE_CODES } from '../config.ts';
import { fetchAllPages } from '../http.ts';
import { keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson } from '../sql.ts';
import type { Source } from './source.ts';

const API = 'https://rnb-api.beta.gouv.fr/api/alpha/buildings/';

const BuildingSchema = z.object({
  rnb_id: z.string(),
  status: z.string(),
  point: z.object({ coordinates: z.tuple([z.number(), z.number()]) }),
  shape: z.unknown(),
  addresses: z.array(z.object({ id: z.string() })).nullish(),
});

type Building = z.infer<typeof BuildingSchema>;

/** Flattens an API building into one line of the raw file. */
export function toRawBuilding(building: Building): Record<string, unknown> {
  const [lon, lat] = building.point.coordinates;
  return {
    rnb_id: building.rnb_id,
    status: building.status,
    lon,
    lat,
    footprint: JSON.stringify(building.shape ?? null),
    address_ids: (building.addresses ?? []).map(({ id }) => id),
  };
}

export const rnb: Source = {
  id: 'rnb',
  origin: API,
  download: async (directory) => {
    const files: string[] = [];
    for (const code of COMMUNE_CODES) {
      const file = join(directory, `buildings-${code}.ndjson`);
      await keepRawFile(file, async () => {
        const url = `${API}?insee_code=${code}&limit=100`;
        const buildings = await fetchAllPages(url, BuildingSchema);
        return toNdjson(buildings.map(toRawBuilding));
      });
      files.push(file);
    }
    return files;
  },
  outputs: (files) => {
    const rows = files
      .map(
        (file) =>
          `SELECT * FROM ${readNdjson(file, {
            rnb_id: 'VARCHAR',
            status: 'VARCHAR',
            lon: 'DOUBLE',
            lat: 'DOUBLE',
            footprint: 'VARCHAR',
            address_ids: 'VARCHAR[]',
          })}`,
      )
      .join(' UNION ALL ');
    return [
      {
        table: 'building',
        query: `
          SELECT rnb_id, status, lon, lat, nullif(footprint, 'null') AS footprint
          FROM (${rows})
          QUALIFY row_number() OVER (PARTITION BY rnb_id ORDER BY rnb_id) = 1
          ORDER BY rnb_id`,
      },
      {
        table: 'building_address',
        query: `
          SELECT DISTINCT rnb_id, unnest(address_ids) AS address_id
          FROM (${rows})
          ORDER BY rnb_id, address_id`,
      },
    ];
  },
};
