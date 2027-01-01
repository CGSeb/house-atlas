import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { NeighbourhoodSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { irisZone } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number): string => {
  const [east, north] = [west + 0.01, 43.61];
  return `SRID=4326;MULTIPOLYGON(((${west} 43.6, ${east} 43.6, ${east} ${north}, ${west} ${north}, ${west} 43.6)))`;
};

const zones = [
  { code: '310440102', name: 'La Plaine', kind: 'H' },
  { code: '310440107', name: 'Zone d’Activités Sud', kind: 'A' },
  { code: '314110000', name: 'Pechbusque', kind: 'Z' },
].map((zone, index) => ({
  ...zone,
  communeCode: zone.code.slice(0, 5),
  geom: square(1.44 + index * 0.01),
}));

describe('GET /neighbourhoods/:code kind (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(irisZone).values(zones);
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

  it.each([
    ['310440102', 'housing'],
    ['310440107', 'activity'],
    ['314110000', 'wholeCommune'],
  ])('tells the kind of the IRIS zone %s', async (code, kind) => {
    const response = await app.inject({
      method: 'GET',
      url: `/neighbourhoods/${code}`,
    });

    expect(response.statusCode).toBe(200);
    expect(NeighbourhoodSchema.parse(response.json())).toMatchObject({
      code,
      kind,
    });
  });
});
