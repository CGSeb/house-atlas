import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  building,
  buildingCharacteristics,
  energyDiagnosis,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const TILES = { z: 18, x: 132123, y: 95719 };

const tileOf = (lon: number, lat: number, z: number) => {
  const n = 2 ** z;
  return {
    x: Math.floor(((lon + 180) / 360) * n),
    y: Math.floor(
      ((1 -
        Math.log(
          Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180),
        ) /
          Math.PI) /
        2) *
        n,
    ),
  };
};

const tilePredicate = (z: number, x: number, y: number) => sql`
  SELECT rnb_id
  FROM "public"."building_map"
  WHERE "geom" && (SELECT ST_Expand(ST_Transform(ST_TileEnvelope(${z}, ${x}, ${y}), 4326), (0.015625 * 360) / 2^${z}))
`;

interface ViewRow {
  rnb_id: string;
  energy_label: string | null;
  construction_year: number | null;
  render_height: number;
  geometries: number;
  holes: number;
}

const HOLED_POLYGON =
  'SRID=4326;POLYGON((1.4440 43.6040, 1.4460 43.6040, 1.4460 43.6060, 1.4440 43.6060, 1.4440 43.6040), (1.4445 43.6045, 1.4455 43.6045, 1.4455 43.6055, 1.4445 43.6055, 1.4445 43.6045))';

const footprintCases = [
  {
    rnbId: 'POLYHOLE01',
    has: 'a polygon with a hole',
    footprint: HOLED_POLYGON,
    inView: true,
  },
  {
    rnbId: 'MULTIPOLY1',
    has: 'a multipolygon of two polygons',
    footprint:
      'SRID=4326;MULTIPOLYGON(((1.4400 43.6000, 1.4410 43.6000, 1.4410 43.6010, 1.4400 43.6010, 1.4400 43.6000)),((1.4420 43.6000, 1.4430 43.6000, 1.4430 43.6010, 1.4420 43.6010, 1.4420 43.6000)))',
    inView: true,
  },
  {
    rnbId: 'COLLECTION1',
    has: 'a collection holding a polygon and a line',
    footprint:
      'SRID=4326;GEOMETRYCOLLECTION(POLYGON((1.4500 43.6100, 1.4510 43.6100, 1.4510 43.6110, 1.4500 43.6110, 1.4500 43.6100)), LINESTRING(1.4520 43.6100, 1.4530 43.6110))',
    inView: true,
  },
  {
    rnbId: 'NLPOINT001',
    has: 'a collection holding only a line and a point',
    footprint:
      'SRID=4326;GEOMETRYCOLLECTION(LINESTRING(1.4520 43.6100, 1.4530 43.6110), POINT(1.4540 43.6120))',
    inView: false,
  },
  {
    rnbId: 'LINEFOOT01',
    has: 'a line',
    footprint: 'SRID=4326;LINESTRING(1.4520 43.6100, 1.4530 43.6110)',
    inView: false,
  },
  {
    rnbId: 'POINTFOOT1',
    has: 'a point',
    footprint: 'SRID=4326;POINT(1.4540 43.6120)',
    inView: false,
  },
  { rnbId: 'NULLFOOT001', has: 'no footprint', footprint: null, inView: false },
];

describe('the footprint index behind the building tiles (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let db: ReturnType<typeof drizzle>;

  const viewRows = async () => {
    const { rows } = await db.execute<ViewRow>(sql`
      SELECT
        rnb_id,
        energy_label,
        construction_year,
        render_height,
        ST_NumGeometries(geom)::int AS geometries,
        ST_NumInteriorRings(ST_GeometryN(geom, 1))::int AS holes
      FROM building_map
    `);
    return new Map(rows.map((row) => [row.rnb_id, row]));
  };

  const tileIds = async (z: number, x: number, y: number) => {
    const { rows } = await db.execute<{ rnb_id: string }>(
      tilePredicate(z, x, y),
    );
    return rows.map(({ rnb_id }) => rnb_id);
  };

  beforeAll(async () => {
    database = await createTestDatabase();
    db = drizzle(database.url);
    await db.insert(building).values(
      footprintCases.map(({ rnbId, footprint }) => ({
        rnbId,
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.4445 43.6045)',
        footprint,
      })),
    );
    await db.insert(energyDiagnosis).values([
      {
        id: 'DPE-POLYHOLE01',
        rnbId: 'POLYHOLE01',
        issuedOn: '2023-04-18',
        energyLabel: 'D',
        constructionYear: 1990,
      },
    ]);
    await db.insert(buildingCharacteristics).values([
      {
        rnbId: 'POLYHOLE01',
        groupId: 'group-POLYHOLE01',
        groupBuildingCount: 1,
        height: 12.34,
        levelCount: null,
      },
    ]);
  });

  afterAll(async () => {
    await db.$client.end();
    await database.drop();
  });

  it('indexes the tile surfaces and keeps the point index', async () => {
    const { rows } = await db.execute<{ indexname: string }>(sql`
      SELECT indexname FROM pg_indexes WHERE tablename = 'building'
    `);
    expect(rows.map(({ indexname }) => indexname).sort()).toEqual([
      'building_footprint_surface_idx',
      'building_geom_idx',
      'building_map_zoom14_surface_idx',
      'building_pkey',
    ]);
  });

  it.each(footprintCases)(
    'shows $rnbId with $has in the tiles, and nothing more',
    async ({ rnbId, inView }) => {
      const rows = await viewRows();
      if (inView) {
        expect(rows.has(rnbId)).toBe(true);
        expect(rows.size).toBe(footprintCases.filter((c) => c.inView).length);
      } else {
        expect(rows.has(rnbId)).toBe(false);
      }
    },
  );

  it('keeps the identifiers, the hole, the label, the year and the height of the holed polygon', async () => {
    const row = (await viewRows()).get('POLYHOLE01');
    expect(row).toMatchObject({
      rnb_id: 'POLYHOLE01',
      energy_label: 'D',
      construction_year: 1990,
      render_height: 12.3,
      geometries: 1,
      holes: 1,
    });
  });

  it('leaves the missing label, year and height absent', async () => {
    const row = (await viewRows()).get('MULTIPOLY1');
    expect(row).toMatchObject({
      rnb_id: 'MULTIPOLY1',
      energy_label: null,
      construction_year: null,
      render_height: 0,
      geometries: 2,
      holes: 0,
    });
  });

  it('finds a building by its surface when its point is outside the tile', async () => {
    await db.insert(building).values([
      {
        rnbId: 'BOUNDARY01',
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.4430 43.6030)',
        footprint:
          'SRID=4326;POLYGON((1.4435 43.6035, 1.4445 43.6035, 1.4445 43.6045, 1.4435 43.6045, 1.4435 43.6035))',
      },
    ]);
    expect(await tileIds(TILES.z, TILES.x, TILES.y)).toContain('BOUNDARY01');
  });

  it('follows inserts, updates, deletes and rollbacks without a manual reindex', async () => {
    await db.insert(building).values([
      {
        rnbId: 'DMLFLOW01',
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.4600 43.6200)',
        footprint:
          'SRID=4326;POLYGON((1.4600 43.6200, 1.4610 43.6200, 1.4610 43.6210, 1.4600 43.6210, 1.4600 43.6200))',
      },
    ]);
    expect((await viewRows()).has('DMLFLOW01')).toBe(true);

    await db
      .update(building)
      .set({
        footprint:
          'SRID=4326;POLYGON((1.4700 43.6300, 1.4710 43.6300, 1.4710 43.6310, 1.4700 43.6310, 1.4700 43.6300))',
      })
      .where(eq(building.rnbId, 'DMLFLOW01'));
    const { rows: moved } = await db.execute<{ rnb_id: string }>(sql`
      SELECT rnb_id FROM building_map
      WHERE geom && ST_MakeEnvelope(1.4700, 43.6300, 1.4710, 43.6310, 4326)
    `);
    expect(moved.map(({ rnb_id }) => rnb_id)).toEqual(['DMLFLOW01']);

    await db.execute(sql`BEGIN`);
    await db.execute(sql`
      INSERT INTO building (rnb_id, status, geom, footprint)
      VALUES ('ROLLBACK01', 'constructed', 'SRID=4326;POINT(1.4800 43.6400)', 'SRID=4326;POLYGON((1.4800 43.6400, 1.4810 43.6400, 1.4810 43.6410, 1.4800 43.6410, 1.4800 43.6400))')
    `);
    await db.execute(sql`ROLLBACK`);
    expect((await viewRows()).has('ROLLBACK01')).toBe(false);

    await db.delete(building).where(eq(building.rnbId, 'DMLFLOW01'));
    expect((await viewRows()).has('DMLFLOW01')).toBe(false);
  });
});

describe('the tile read plan of a dense territory (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let db: ReturnType<typeof drizzle>;

  beforeAll(async () => {
    database = await createTestDatabase();
    db = drizzle(database.url);
    await db.execute(sql`
      INSERT INTO building (rnb_id, status, geom, footprint)
      SELECT
        'GEN' || g,
        'constructed',
        ST_SetSRID(ST_MakePoint(4.80 + (g % 100) * 0.001, 45.70 + floor(g / 100) * 0.001), 4326),
        ST_SetSRID(ST_MakeEnvelope(
          4.80 + (g % 100) * 0.001,
          45.70 + floor(g / 100) * 0.001,
          4.80 + (g % 100) * 0.001 + 0.0005,
          45.70 + floor(g / 100) * 0.001 + 0.0005,
          4326
        ), 4326)
      FROM generate_series(1, 30000) g
    `);
    await db.execute(sql`ANALYZE building`);
  });

  afterAll(async () => {
    await db.$client.end();
    await database.drop();
  });

  it('reads a z18 tile from the footprint index, not from a full scan', async () => {
    const { x, y } = tileOf(4.85, 45.75, 18);
    const { rows } = await db.execute<{ 'QUERY PLAN': string }>(sql`
      EXPLAIN (COSTS OFF) ${tilePredicate(18, x, y)}
    `);
    const plan = rows.map(({ 'QUERY PLAN': line }) => line).join('\n');
    expect(plan).toContain('building_footprint_surface_idx');
    expect(plan).not.toContain('Seq Scan on building');
  });
});
