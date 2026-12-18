import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { NeighbourhoodSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { heatIsland, irisZone } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number): string => {
  const [east, north] = [west + 0.01, 43.61];
  return `SRID=4326;MULTIPOLYGON(((${west} 43.6, ${east} 43.6, ${east} ${north}, ${west} ${north}, ${west} 43.6)))`;
};

const zones = [
  { code: '310440101', kind: 'H' },
  { code: '310440102', kind: 'H' },
  { code: '310440201', kind: 'H' },
  { code: '310440301', kind: 'H' },
  { code: '310440401', kind: 'H' },
  { code: '310440501', kind: 'H' },
  { code: '310440601', kind: 'A' },
  { code: '310440701', kind: 'H' },
].map((zone, index) => ({
  ...zone,
  name: `Quartier ${zone.code}`,
  communeCode: zone.code.slice(0, 5),
  geom: square(1.44 + index * 0.01),
}));

const areas = [
  { areaCode: '3104401', intensity: 6.44 },
  { areaCode: '3104402', intensity: 6.45 },
  { areaCode: '3104403', intensity: 7.44 },
  { areaCode: '3104404', intensity: 7.45 },
  { areaCode: '3104405', intensity: 6.35 },
  { areaCode: '3104406', intensity: 7.55 },
];

describe('GET /neighbourhoods/:code heat island (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(irisZone).values(zones);
    await db.insert(heatIsland).values(areas);
    await db.$client.end();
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
    await database.drop();
  });

  const neighbourhood = async (code: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/neighbourhoods/${code}`,
    });
    expect(response.statusCode).toBe(200);
    return NeighbourhoodSchema.parse(response.json());
  };

  it.each([
    ['310440101', 6.4, 'low'],
    ['310440201', 6.5, 'medium'],
    ['310440301', 7.4, 'medium'],
    ['310440401', 7.5, 'high'],
    ['310440501', 6.4, 'low'],
    ['310440601', 7.6, 'high'],
  ])(
    'rounds the heat island of %s to %s °C and ranks it %s',
    async (code, intensity, level) => {
      expect((await neighbourhood(code)).heatIsland).toEqual({
        intensity,
        level,
      });
    },
  );

  it('gives the same heat island to two IRIS zones of one large area', async () => {
    const first = await neighbourhood('310440101');
    const second = await neighbourhood('310440102');

    expect(second.heatIsland).toEqual(first.heatIsland);
    expect(second.heatIsland).toEqual({ intensity: 6.4, level: 'low' });
  });

  it('gives no heat island to a zone whose large area was not studied, beside a studied one', async () => {
    expect((await neighbourhood('310440701')).heatIsland).toBeNull();
  });

  it('gives a heat island to a covered activity zone', async () => {
    expect(await neighbourhood('310440601')).toMatchObject({
      kind: 'activity',
      heatIsland: { intensity: 7.6, level: 'high' },
    });
  });

  it('keeps the commune response without a heat island', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/communes/31044',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).not.toHaveProperty('heatIsland');
  });
});
