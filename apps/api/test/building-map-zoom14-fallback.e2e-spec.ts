import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { building } from '../src/db/schema.js';
import { denseFootprint } from './building-map-zoom14-fixtures.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const OVERLAP_WEST =
  'SRID=4326;POLYGON((1.4560 43.6040, 1.4570 43.6040, 1.4570 43.6050, 1.4560 43.6050, 1.4560 43.6040))';

const OVERLAP_EAST =
  'SRID=4326;POLYGON((1.4565 43.6040, 1.4580 43.6040, 1.4580 43.6050, 1.4565 43.6050, 1.4565 43.6040))';

const BOWTIE_FOOTPRINT =
  'SRID=4326;POLYGON((1.4600 43.6040, 1.4610 43.6050, 1.4610 43.6040, 1.4600 43.6050, 1.4600 43.6040))';

describe('the level 14 view fallback branch (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let db: ReturnType<typeof drizzle>;

  beforeAll(async () => {
    database = await createTestDatabase();
    db = drizzle(database.url);
    await db.insert(building).values([
      {
        rnbId: 'INVALID01',
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.4605 43.6045)',
        footprint: BOWTIE_FOOTPRINT,
      },
      {
        rnbId: 'OVERLAP01',
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.4565 43.6045)',
        footprint: OVERLAP_WEST,
      },
      {
        rnbId: 'OVERLAP02',
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.4572 43.6045)',
        footprint: OVERLAP_EAST,
      },
      {
        rnbId: 'ISOLATED01',
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.4445 43.6045)',
        footprint: denseFootprint,
      },
    ]);
  });

  afterAll(async () => {
    await db.$client.end();
    await database.drop();
  });

  it('serves the original trace when simplification invalidates the geometry', async () => {
    const { rows } = await db.execute<{
      same: boolean;
      base_valid: boolean;
    }>(sql`
      SELECT ST_AsText(b.geom) = ST_AsText(z.geom) AS same, ST_IsValid(b.geom) AS base_valid
      FROM building_map b
      JOIN building_map_zoom14 z ON z.rnb_id = b.rnb_id
      WHERE b.rnb_id = 'INVALID01'
    `);
    expect(rows).toEqual([{ same: true, base_valid: false }]);
  });

  it('serves the original trace for neighbours whose simplification would overlap, and keeps the existing overlap', async () => {
    const { rows } = await db.execute<{
      west_same: boolean;
      east_same: boolean;
      overlap: boolean;
    }>(sql`
      SELECT
        ST_AsText(b1.geom) = ST_AsText(z1.geom) AS west_same,
        ST_AsText(b2.geom) = ST_AsText(z2.geom) AS east_same,
        ST_Area(ST_Intersection(z1.geom, z2.geom)) > 0 AS overlap
      FROM building_map b1
      JOIN building_map_zoom14 z1 ON z1.rnb_id = b1.rnb_id
      JOIN building_map b2 ON b2.rnb_id = 'OVERLAP02'
      JOIN building_map_zoom14 z2 ON z2.rnb_id = b2.rnb_id
      WHERE b1.rnb_id = 'OVERLAP01'
    `);
    expect(rows).toEqual([{ west_same: true, east_same: true, overlap: true }]);
  });

  it('keeps the simplified trace of a building that overlaps no neighbour', async () => {
    const { rows } = await db.execute<{
      base_points: number;
      view_points: number;
    }>(sql`
      SELECT ST_NPoints(b.geom)::int AS base_points, ST_NPoints(z.geom)::int AS view_points
      FROM building_map b
      JOIN building_map_zoom14 z ON z.rnb_id = b.rnb_id
      WHERE b.rnb_id = 'ISOLATED01'
    `);
    expect(rows[0]?.view_points).toBeLessThan(rows[0]?.base_points ?? 0);
  });
});
