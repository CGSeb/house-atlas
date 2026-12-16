import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { BuildingSchema } from '@house-atlas/shared';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { building, buildingCharacteristics } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const FOOTPRINT =
  'SRID=4326;POLYGON((1.4956 43.6143, 1.4957 43.6143, 1.4957 43.6144, 1.4956 43.6144, 1.4956 43.6143))';

const characteristics = (
  rnbId: string,
  height: number | null,
  levelCount: number | null,
  groupBuildingCount: number,
) => ({
  rnbId,
  groupId: `group-${rnbId}`,
  groupBuildingCount,
  height,
  levelCount,
});

const cases = [
  {
    rnbId: 'KNOWNHEIGHT1',
    has: 'a known height, whatever its group says',
    height: 12.34,
    levelCount: null,
    renderHeight: 12.3,
  },
  {
    rnbId: 'HALFMETRE001',
    has: 'a height of exactly 0.5 m',
    height: 0.5,
    levelCount: 2,
    renderHeight: 0.5,
  },
  {
    rnbId: 'LOWHEIGHT001',
    has: 'a height under 0.5 m, alone in its group with levels',
    height: null,
    levelCount: 2,
    renderHeight: 6,
  },
  {
    rnbId: 'NOHEIGHT0001',
    has: 'no height, alone in its group with levels',
    height: null,
    levelCount: 3,
    renderHeight: 9,
  },
  {
    rnbId: 'GROUPED00001',
    has: 'no height, in a group of several buildings with levels',
    height: null,
    levelCount: null,
    renderHeight: 0,
  },
  {
    rnbId: 'NOLEVEL00001',
    has: 'no height and zero levels, alone in its group',
    height: null,
    levelCount: null,
    renderHeight: 0,
  },
  {
    rnbId: 'NOBDNB000001',
    has: 'no BDNB record',
    height: null,
    levelCount: null,
    renderHeight: 0,
  },
];

describe('height of a building, in its tiles and GET /buildings/:rnbId (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let db: ReturnType<typeof drizzle>;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    db = drizzle(database.url);
    await db.insert(building).values(
      cases.map(({ rnbId }) => ({
        rnbId,
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.49565 43.61435)',
        footprint: FOOTPRINT,
      })),
    );
    await db
      .insert(buildingCharacteristics)
      .values([
        { ...characteristics('KNOWNHEIGHT1', 12.34, 1, 105), groupId: 'tower' },
        characteristics('HALFMETRE001', 0.5, 2, 1),
        characteristics('LOWHEIGHT001', 0.4, 2, 1),
        characteristics('NOHEIGHT0001', null, 3, 1),
        characteristics('GROUPED00001', null, 4, 3),
        characteristics('NOLEVEL00001', null, 0, 1),
      ]);
    process.env['DATABASE_URL'] = database.url;
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(
      new NodeAdapter(),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await db.$client.end();
    await database.drop();
  });

  const renderHeights = async () => {
    const { rows } = await db.execute<{
      rnb_id: string;
      render_height: number;
      type: string;
    }>(sql`
      SELECT rnb_id, render_height, pg_typeof(render_height)::text AS type
      FROM building_map
    `);
    return new Map(rows.map((row) => [row.rnb_id, row]));
  };

  it.each(cases)(
    'gives $rnbId, with $has, its height and level count',
    async ({ rnbId, height, levelCount }) => {
      const response = await app.inject({
        method: 'GET',
        url: `/buildings/${rnbId}`,
      });

      expect(response.statusCode).toBe(200);
      expect(BuildingSchema.parse(response.json())).toMatchObject({
        rnbId,
        height,
        levelCount,
      });
    },
  );

  it.each(cases)(
    'raises $rnbId, with $has, to its render height in the tiles',
    async ({ rnbId, renderHeight }) => {
      expect((await renderHeights()).get(rnbId)).toEqual({
        rnb_id: rnbId,
        render_height: renderHeight,
        type: 'double precision',
      });
    },
  );

  it('keeps every building with a footprint in the tiles, once', async () => {
    expect([...(await renderHeights()).keys()].sort()).toEqual(
      cases.map(({ rnbId }) => rnbId).sort(),
    );
  });
});
