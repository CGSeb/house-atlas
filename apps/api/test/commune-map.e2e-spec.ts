import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { address, irisZone } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const polygon = (corners: [number, number][]): string =>
  `SRID=4326;MULTIPOLYGON(((${[...corners, corners[0] ?? [0, 0]]
    .map(([lon, lat]) => `${lon} ${lat}`)
    .join(', ')})))`;

const square = (west: number, south: number): [number, number][] => [
  [west, south],
  [west + 0.1, south],
  [west + 0.1, south + 0.1],
  [west, south + 0.1],
];

const zone = (code: string, corners: [number, number][], kind = 'H') => ({
  code,
  communeCode: code.slice(0, 5),
  name: `Quartier ${code}`,
  kind,
  geom: polygon(corners),
});

describe('commune tile views (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let db: ReturnType<typeof drizzle>;

  beforeAll(async () => {
    database = await createTestDatabase();
    db = drizzle(database.url);
    await db
      .insert(irisZone)
      .values([
        zone('310440101', square(1, 43)),
        zone('310440102', square(1.1, 43)),
        zone('310440103', square(1.2, 43)),
        zone('310440104', square(1, 43.1)),
        zone('310440105', square(1.2, 43.1)),
        zone('314110000', square(2, 43), 'Z'),
      ]);
    await db.insert(address).values({
      id: '31044_0329_00014',
      communeCode: '31044',
      street: 'Rue Floréal',
      city: 'Balma',
      parcelIds: [],
      geom: 'SRID=4326;POINT(1.05 43.05)',
    });
  });

  afterAll(async () => {
    await db.$client.end();
    await database.drop();
  });

  it('draws one outline per commune, the union of its neighbourhoods', async () => {
    const { rows } = await db.execute<{
      code: string;
      name: string;
      type: string;
      parts: number;
      area: number;
    }>(sql`
      SELECT code, name, ST_GeometryType(geom) AS type,
        ST_NumGeometries(geom) AS parts, round(ST_Area(geom)::numeric, 6)::float AS area
      FROM commune_map ORDER BY code
    `);

    expect(rows).toEqual([
      {
        code: '31044',
        name: 'Balma',
        type: 'ST_MultiPolygon',
        parts: 1,
        area: 0.05,
      },
      {
        code: '31411',
        name: 'Commune 31411',
        type: 'ST_MultiPolygon',
        parts: 1,
        area: 0.01,
      },
    ]);
  });

  it('puts the label of each commune inside its outline', async () => {
    const { rows } = await db.execute<{
      code: string;
      name: string;
      inside: boolean;
    }>(sql`
      SELECT l.code, l.name, ST_Contains(m.geom, l.geom) AS inside
      FROM commune_label_map l JOIN commune_map m ON m.code = l.code
      ORDER BY l.code
    `);

    expect(rows).toEqual([
      { code: '31044', name: 'Balma', inside: true },
      { code: '31411', name: 'Commune 31411', inside: true },
    ]);
  });

  it('gives the tile server a typed geometry in WGS 84', async () => {
    const { rows } = await db.execute<{
      layer: string;
      type: string;
      srid: number;
    }>(sql`
      SELECT f_table_name AS layer, type, srid FROM geometry_columns
      WHERE f_table_name IN ('commune_map', 'commune_label_map')
      ORDER BY f_table_name
    `);

    expect(rows).toEqual([
      { layer: 'commune_label_map', type: 'POINT', srid: 4326 },
      { layer: 'commune_map', type: 'MULTIPOLYGON', srid: 4326 },
    ]);
  });
});
