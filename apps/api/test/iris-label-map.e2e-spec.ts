import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { address, irisZone } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

type Ring = [number, number][];

const ring = (corners: Ring): string =>
  `(${[...corners, corners[0] ?? [0, 0]]
    .map(([lon, lat]) => `${lon} ${lat}`)
    .join(', ')})`;

const multiPolygon = (polygons: Ring[][]): string =>
  `SRID=4326;MULTIPOLYGON(${polygons
    .map((rings) => `(${rings.map(ring).join(', ')})`)
    .join(', ')})`;

const square = (west: number, south: number, side = 0.1): Ring => [
  [west, south],
  [west + side, south],
  [west + side, south + side],
  [west, south + side],
];

const zone = (code: string, polygons: Ring[][], kind = 'H') => ({
  code,
  communeCode: code.slice(0, 5),
  name: `Quartier ${code}`,
  kind,
  geom: multiPolygon(polygons),
});

describe('neighbourhood label tile view (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let db: ReturnType<typeof drizzle>;

  beforeAll(async () => {
    database = await createTestDatabase();
    db = drizzle(database.url);
    await db
      .insert(irisZone)
      .values([
        zone('310440101', [[square(1, 43)]]),
        zone('310440102', [[square(1.1, 43, 0.3), square(1.15, 43.05, 0.2)]]),
        zone('310440103', [[square(1, 43.4)], [square(1.5, 43.4)]]),
        zone('314110000', [[square(2, 43)]], 'Z'),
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

  it('gives each neighbourhood one point inside its outline, with its code, name and commune', async () => {
    const { rows } = await db.execute<{
      code: string;
      name: string;
      commune: string;
      points: number;
      inside: boolean;
    }>(sql`
      SELECT z.code, l.name, l.commune, count(l.code)::int AS points,
        bool_and(ST_Contains(z.geom, l.geom)) AS inside
      FROM iris_zone z LEFT JOIN iris_label_map l ON l.code = z.code
      GROUP BY z.code, l.name, l.commune ORDER BY z.code
    `);

    expect(rows).toEqual([
      {
        code: '310440101',
        name: 'Quartier 310440101',
        commune: 'Balma',
        points: 1,
        inside: true,
      },
      {
        code: '310440102',
        name: 'Quartier 310440102',
        commune: 'Balma',
        points: 1,
        inside: true,
      },
      {
        code: '310440103',
        name: 'Quartier 310440103',
        commune: 'Balma',
        points: 1,
        inside: true,
      },
      {
        code: '314110000',
        name: 'Quartier 314110000',
        commune: 'Commune 31411',
        points: 1,
        inside: true,
      },
    ]);
  });

  it('keeps the point off the hole and off the gap, where the centre falls', async () => {
    const { rows } = await db.execute<{
      code: string;
      centreInside: boolean;
      labelInside: boolean;
    }>(sql`
      SELECT z.code,
        ST_Contains(z.geom, ST_Centroid(z.geom)) AS "centreInside",
        ST_Contains(z.geom, l.geom) AS "labelInside"
      FROM iris_zone z JOIN iris_label_map l ON l.code = z.code
      WHERE z.code IN ('310440102', '310440103') ORDER BY z.code
    `);

    expect(rows).toEqual([
      { code: '310440102', centreInside: false, labelInside: true },
      { code: '310440103', centreInside: false, labelInside: true },
    ]);
  });

  it('gives the tile server a typed point in WGS 84', async () => {
    const { rows } = await db.execute<{ type: string; srid: number }>(sql`
      SELECT type, srid FROM geometry_columns
      WHERE f_table_name = 'iris_label_map'
    `);

    expect(rows).toEqual([{ type: 'POINT', srid: 4326 }]);
  });
});
