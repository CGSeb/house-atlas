import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  building,
  buildingCharacteristics,
  energyDiagnosis,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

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

const DEVIATION_LIMIT = 0.000025;

const denseFootprint = (() => {
  const ring: string[] = [];
  for (let index = 0; index < 200; index += 1) {
    const angle = (index / 200) * 2 * Math.PI;
    const wobble = 0.00005 * Math.sin(index / 3);
    const lon = 1.444 + (0.0008 + wobble) * Math.cos(angle);
    const lat = 43.604 + (0.0008 + wobble) * Math.sin(angle);
    ring.push(`${lon.toFixed(7)} ${lat.toFixed(7)}`);
  }
  ring.push(ring[0] ?? '');
  return `SRID=4326;POLYGON((${ring.join(', ')}))`;
})();

const HOLED_POLYGON =
  'SRID=4326;POLYGON((1.4440 43.6040, 1.4460 43.6040, 1.4460 43.6060, 1.4440 43.6060, 1.4440 43.6040), (1.4450 43.6048, 1.44504 43.6048, 1.44504 43.60484, 1.4450 43.60484, 1.4450 43.6048))';

const TINY_POLYGON =
  'SRID=4326;POLYGON((1.4440 43.6040, 1.444054 43.6040, 1.444054 43.604045, 1.4440 43.604045, 1.4440 43.6040))';

const LINE_FOOTPRINT = 'SRID=4326;LINESTRING(1.4520 43.6100, 1.4530 43.6110)';

interface ViewRow {
  rnb_id: string;
  energy_label: string | null;
  construction_year: number | null;
  render_height: number;
  geometries: number;
  holes: number;
  points: number;
  valid: boolean;
  area: string;
}

const describeFootprintCases = [
  { rnbId: 'DENSE01', footprint: denseFootprint, inView: true },
  { rnbId: 'HOLED01', footprint: HOLED_POLYGON, inView: true },
  { rnbId: 'TINY01', footprint: TINY_POLYGON, inView: true },
  { rnbId: 'LINEFOOT1', footprint: LINE_FOOTPRINT, inView: false },
  { rnbId: 'NULLFOOT01', footprint: null, inView: false },
];

describe('the level 14 building tiles (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let db: ReturnType<typeof drizzle>;

  const rowsOf = async (view: 'building_map' | 'building_map_zoom14') => {
    const from =
      view === 'building_map'
        ? sql`FROM building_map`
        : sql`FROM building_map_zoom14`;
    const { rows } = await db.execute<ViewRow>(sql`
      SELECT
        rnb_id,
        energy_label,
        construction_year,
        render_height,
        ST_NumGeometries(geom)::int AS geometries,
        ST_NumInteriorRings(ST_GeometryN(geom, 1))::int AS holes,
        ST_NPoints(geom)::int AS points,
        ST_IsValid(geom) AS valid,
        ST_Area(geom)::text AS area
      ${from}
    `);
    return new Map(rows.map((row) => [row.rnb_id, row]));
  };

  beforeAll(async () => {
    database = await createTestDatabase();
    db = drizzle(database.url);
    await db.insert(building).values(
      describeFootprintCases.map(({ rnbId, footprint }) => ({
        rnbId,
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.4445 43.6045)',
        footprint,
      })),
    );
    await db.insert(energyDiagnosis).values([
      {
        id: 'DPE-DENSE01',
        rnbId: 'DENSE01',
        issuedOn: '2023-04-18',
        energyLabel: 'D',
        constructionYear: 1990,
      },
    ]);
    await db.insert(buildingCharacteristics).values([
      {
        rnbId: 'DENSE01',
        groupId: 'group-DENSE01',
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

  it('serves the same buildings with the same attributes at every level', async () => {
    const [base, zoom14] = [
      await rowsOf('building_map'),
      await rowsOf('building_map_zoom14'),
    ];
    expect([...zoom14.keys()].sort()).toEqual([...base.keys()].sort());
    expect([...zoom14.keys()].sort()).toEqual(
      describeFootprintCases
        .filter(({ inView }) => inView)
        .map(({ rnbId }) => rnbId)
        .sort(),
    );
    for (const [rnbId, row] of base) {
      expect(zoom14.get(rnbId)).toMatchObject({
        rnb_id: row.rnb_id,
        energy_label: row.energy_label,
        construction_year: row.construction_year,
        render_height: row.render_height,
        geometries: row.geometries,
        holes: row.holes,
        valid: true,
      });
    }
  });

  it('keeps the parts, the hole, the identifier, the label, the year and the height', async () => {
    const zoom14 = await rowsOf('building_map_zoom14');
    expect(zoom14.get('HOLED01')).toMatchObject({
      rnb_id: 'HOLED01',
      energy_label: null,
      construction_year: null,
      render_height: 0,
      geometries: 1,
      holes: 1,
      valid: true,
    });
    expect(zoom14.get('DENSE01')).toMatchObject({
      energy_label: 'D',
      construction_year: 1990,
      render_height: 12.3,
      valid: true,
    });
    expect(zoom14.get('TINY01')).toMatchObject({
      geometries: 1,
      holes: 0,
      valid: true,
    });
    const tinyArea = zoom14.get('TINY01')?.area;
    expect(tinyArea).toBeDefined();
    expect(Number(tinyArea)).toBeGreaterThan(0);
  });

  it('drops the vertices the tolerance allows and stays within a pixel at zoom 14', async () => {
    const [base, zoom14] = [
      await rowsOf('building_map'),
      await rowsOf('building_map_zoom14'),
    ];
    const dense = base.get('DENSE01');
    const simplified = zoom14.get('DENSE01');
    expect(dense?.points).toBe(201);
    expect(simplified?.points).toBeLessThan(dense?.points ?? 0);
    const { rows } = await db.execute<{ distance: string }>(sql`
      SELECT ST_HausdorffDistance(b.geom, z.geom)::text AS distance
      FROM building_map b
      JOIN building_map_zoom14 z ON z.rnb_id = b.rnb_id
      WHERE b.rnb_id = 'DENSE01'
    `);
    expect(Number(rows[0]?.distance)).toBeLessThanOrEqual(DEVIATION_LIMIT);
  });

  it('finds a building by its surface when its point is outside the tile', async () => {
    const { rows } = await db.execute<{ rnb_id: string }>(sql`
      SELECT rnb_id
      FROM building_map_zoom14
      WHERE geom && (SELECT ST_Expand(ST_Transform(ST_TileEnvelope(14, ${tileOf(1.4445, 43.6045, 14).x}, ${tileOf(1.4445, 43.6045, 14).y}), 4326), (0.015625 * 360) / 2^14))
    `);
    expect(rows.map(({ rnb_id }) => rnb_id).sort()).toContain('DENSE01');
  });
});

describe('the level 14 tile read plan of a dense territory (e2e, real PostGIS)', () => {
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
        ST_SetSRID(ST_MakePoint(1.44 + (g % 300) * 0.0004, 43.60 + floor(g / 300) * 0.0004), 4326),
        ST_SetSRID(ST_MakeEnvelope(
          1.44 + (g % 300) * 0.0004, 43.60 + floor(g / 300) * 0.0004,
          1.44 + (g % 300) * 0.0004 + 0.0003, 43.60 + floor(g / 300) * 0.0004 + 0.0003, 4326
        ), 4326)
      FROM generate_series(1, 30000) g
    `);
    await db.execute(sql`ANALYZE building`);
  });

  afterAll(async () => {
    await db.$client.end();
    await database.drop();
  });

  it('reads a level 14 tile from the simplified surface index, not from a full scan', async () => {
    const { x, y } = tileOf(1.4445, 43.6045, 14);
    const { rows } = await db.execute<{ 'QUERY PLAN': string }>(sql`
      EXPLAIN (COSTS OFF)
      SELECT rnb_id FROM building_map_zoom14
      WHERE geom && ST_Transform(ST_TileEnvelope(14, ${x}, ${y}), 4326)
    `);
    const plan = rows.map(({ 'QUERY PLAN': line }) => line).join('\n');
    expect(plan).toContain('building_map_zoom14_surface_idx');
    expect(plan).not.toContain('Seq Scan on building');
  });
});
