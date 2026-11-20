import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { RAW_DIR } from '../config.ts';
import { fetchJson } from '../http.ts';
import { featureCollection, keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson } from '../sql.ts';
import type { Source } from './source.ts';

const WFS = 'https://mapsref.brgm.fr/wxs/georisques/risques';
const COMMUNE_MARGIN_DEGREES = 0.001;
const IRIS_FILE = join(RAW_DIR, 'iris', 'iris.ndjson');

const ClaySchema = featureCollection(z.object({ id: z.enum(['1', '2', '3']) }));

const IrisLineSchema = z.object({ geojson: z.string() });

function coordinates(value: unknown): number[][] {
  if (!Array.isArray(value)) return [];
  const items: unknown[] = value;
  const [first, second] = items;
  if (typeof first === 'number' && typeof second === 'number') {
    return [[first, second]];
  }
  return items.flatMap(coordinates);
}

export function boundingBox(geojsonLines: readonly string[]): string {
  const points = geojsonLines.flatMap((line) => {
    const { geojson } = IrisLineSchema.parse(JSON.parse(line));
    const geometry = z
      .object({ coordinates: z.unknown() })
      .parse(JSON.parse(geojson));
    return coordinates(geometry.coordinates);
  });
  const lons = points.map(([lon = 0]) => lon);
  const lats = points.map(([, lat = 0]) => lat);
  return [
    Math.min(...lats),
    Math.min(...lons),
    Math.max(...lats),
    Math.max(...lons),
    'urn:ogc:def:crs:EPSG::4326',
  ].join(',');
}

async function downloadClay(): Promise<string> {
  const lines = readFileSync(IRIS_FILE, 'utf8').split('\n').filter(Boolean);
  const query = new URLSearchParams({
    SERVICE: 'WFS',
    VERSION: '2.0.0',
    REQUEST: 'GetFeature',
    TYPENAMES: 'ms:ALEARG_REALISE',
    OUTPUTFORMAT: 'geojson',
    SRSNAME: 'EPSG:4326',
    BBOX: boundingBox(lines),
  });
  const { features } = await fetchJson(`${WFS}?${query}`, ClaySchema);
  return toNdjson(
    features.map(({ properties, geometry }) => ({
      level: Number(properties.id),
      geojson: JSON.stringify(geometry),
    })),
  );
}

export const clay: Source = {
  id: 'clay',
  origin: WFS,
  extensions: ['spatial'],
  download: async (directory) => {
    const file = join(directory, 'alearg.ndjson');
    await keepRawFile(file, downloadClay);
    return [file, IRIS_FILE];
  },
  outputs: ([file = '', irisFile = '']) => [
    {
      table: 'clay_exposure_zone',
      query: `
        WITH commune AS (
          SELECT commune_code,
            ST_Buffer(ST_Union_Agg(ST_MakeValid(ST_GeomFromGeoJSON(geojson))), ${COMMUNE_MARGIN_DEGREES}) AS geom
          FROM ${readNdjson(irisFile, { commune_code: 'VARCHAR', geojson: 'VARCHAR' })}
          GROUP BY commune_code
        ),
        zone AS (
          SELECT level, ST_MakeValid(ST_GeomFromGeoJSON(geojson)) AS geom
          FROM ${readNdjson(file, { level: 'INTEGER', geojson: 'VARCHAR' })}
        )
        SELECT c.commune_code, z.level,
          ST_AsGeoJSON(ST_Union_Agg(ST_Intersection(z.geom, c.geom))) AS geojson
        FROM zone z JOIN commune c ON ST_Intersects(z.geom, c.geom)
        GROUP BY c.commune_code, z.level
        ORDER BY c.commune_code, z.level`,
    },
  ],
};
