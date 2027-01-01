import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { z } from 'zod';
import { DEPARTMENT, RAW_DIR } from '../config.ts';
import { fetchBytes, fetchJson } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { readNdjson, sqlString } from '../sql.ts';
import { iris } from './iris.ts';
import type { Source } from './source.ts';

const SLUG =
  'cartes-de-bruit-strategiques-des-reseaux-routiers-et-ferroviaires-non-concedes-directive-europeenne-2002-49-ce';
const DATASET = `https://www.data.gouv.fr/api/1/datasets/${SLUG}/`;
const PADDED = DEPARTMENT.padStart(3, '0');
const COMMUNE_MARGIN_DEGREES = 0.001;
const LAYERS = { road: 'R_A_LD', rail: 'F_A_LD' } as const;

const ResourceSchema = z.object({ title: z.string(), latest: z.url() });
const DatasetSchema = z.object({ resources: z.array(ResourceSchema) });

function shapefilePart(archive: Uint8Array, layer: string, extension: string) {
  const suffix = `N_BRUIT_ZBR_INFRA_${layer}_S_${PADDED}.${extension}`;
  const parts = Object.values(
    unzipSync(archive, { filter: ({ name }) => name.endsWith(suffix) }),
  );
  const [part] = parts;
  if (part === undefined || parts.length > 1) {
    throw new Error(`Expected one ${suffix} file in the CBS archive`);
  }
  return Buffer.from(part);
}

async function archive(): Promise<Buffer> {
  const title = `CBS2022 Département ${PADDED}.zip`;
  const { resources } = await fetchJson(DATASET, DatasetSchema);
  const matches = resources.filter(({ title: name }) => name === title);
  const [match] = matches;
  if (match === undefined || matches.length > 1) {
    throw new Error(`${DATASET} does not hold exactly one ${title}`);
  }
  const bytes = await fetchBytes(match.latest);
  if (bytes === undefined) {
    throw new Error(`${match.latest} does not exist`);
  }
  return bytes;
}

const LAMBERT93 = 'EPSG:2154';
const WGS84 = 'EPSG:4326';

const readShapefile = (file: string): string =>
  `ST_ReadSHP(${sqlString(file)})`;

const zoneQuery = (infrastructure: string, file: string): string => `
      SELECT ${sqlString(infrastructure)} AS infrastructure,
        TRY_CAST(LEGENDE AS INTEGER) AS low_db,
        ST_MakeValid(ST_Transform(geom, ${sqlString(LAMBERT93)}, ${sqlString(WGS84)}, true)) AS geom
      FROM ${readShapefile(file)}
      WHERE CBSTYPE = 'A' AND INDICETYPE = 'LD'`;

const zones = ([road = '', rail = '']: readonly string[]): string =>
  [zoneQuery('road', road), zoneQuery('rail', rail)].join(' UNION ALL ');

function extractQuery([
  road = '',
  rail = '',
  irisFile = '',
]: readonly string[]): string {
  const commune = `
    SELECT commune_code,
      ST_Buffer(ST_Union_Agg(ST_MakeValid(ST_GeomFromGeoJSON(geojson))), ${COMMUNE_MARGIN_DEGREES}) AS geom
    FROM ${readNdjson(irisFile, { commune_code: 'VARCHAR', geojson: 'VARCHAR' })}
    GROUP BY commune_code`;
  return `
    WITH commune AS (${commune}),
    zone AS (${zones([road, rail])}),
    band AS (
      SELECT infrastructure, low_db,
        LEAD(low_db) OVER band AS next_low
      FROM (SELECT DISTINCT infrastructure, low_db FROM zone)
      WINDOW band AS (PARTITION BY infrastructure ORDER BY low_db)
    )
    SELECT c.commune_code, z.infrastructure, b.low_db, b.next_low AS high_db,
      ST_AsGeoJSON(ST_Union_Agg(ST_Intersection(z.geom, c.geom))) AS geojson
    FROM zone z
    JOIN band b ON b.infrastructure = z.infrastructure AND b.low_db = z.low_db
    JOIN commune c ON ST_Intersects(z.geom, c.geom)
    GROUP BY c.commune_code, z.infrastructure, b.low_db, b.next_low
    ORDER BY c.commune_code, z.infrastructure, b.low_db`;
}

export const noise: Source = {
  id: 'noise',
  origin: DATASET,
  extensions: ['spatial'],
  download: async (directory) => {
    const file = join(directory, `cbs2022-departement-${PADDED}.zip`);
    if (!(await keepRawFile(file, archive))) {
      throw new Error(`${DATASET} does not exist`);
    }
    const archiveBytes = readFileSync(file);
    const files: string[] = [];
    for (const layer of Object.values(LAYERS)) {
      for (const extension of ['shp', 'shx', 'dbf', 'cpg']) {
        const part = join(
          directory,
          `N_BRUIT_ZBR_INFRA_${layer}_S_${PADDED}.${extension}`,
        );
        await keepRawFile(part, () =>
          Promise.resolve(shapefilePart(archiveBytes, layer, extension)),
        );
        if (extension === 'shp') files.push(part);
      }
    }
    const [irisFile] = await iris.download(join(RAW_DIR, 'iris'));
    if (irisFile === undefined) {
      throw new Error('The IRIS outlines did not download');
    }
    return [...files, irisFile];
  },
  outputs: (files) => [
    {
      table: 'noise_exposure_zone',
      query: extractQuery(files),
    },
  ],
};
