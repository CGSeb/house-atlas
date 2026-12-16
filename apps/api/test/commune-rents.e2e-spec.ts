import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { CommuneRentsSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { communeRent, irisZone, sourceExtract } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number): string => {
  const [east, north] = [west + 0.1, 43.1];
  return `SRID=4326;MULTIPOLYGON(((${west} 43, ${east} 43, ${east} ${north}, ${west} ${north}, ${west} 43)))`;
};

const zone = (code: string, west: number, kind = 'H') => ({
  code,
  communeCode: code.slice(0, 5),
  name: `Quartier ${code}`,
  kind,
  geom: square(west),
});

type Rent = typeof communeRent.$inferInsert;

const rent = (
  communeCode: string,
  propertyType: string,
  estimate: Partial<Rent> = {},
): Rent => ({
  communeCode,
  propertyType,
  rentPerSqm: 13.5358505647307,
  lowerPerSqm: 11.7483799475194,
  upperPerSqm: 15.5952779301632,
  scale: 'commune',
  listings: 2253,
  adjustedR2: 0.905787871496909,
  ...estimate,
});

describe('GET /communes/:code/rents (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db
      .insert(irisZone)
      .values([
        zone('310440101', 1),
        zone('310440102', 1.1),
        zone('314110000', 2, 'Z'),
      ]);
    await db
      .insert(communeRent)
      .values([
        rent('31044', 'house', { rentPerSqm: 14.9234547195791, listings: 418 }),
        rent('31044', 'apartment'),
        rent('31999', 'apartment'),
      ]);
    await db
      .insert(sourceExtract)
      .values({ source: 'rent-map', retrievedOn: '2026-11-20' });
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

  const get = (code: string) =>
    app.inject({ method: 'GET', url: `/communes/${code}/rents` });

  const rentsOf = async (code: string) => {
    const response = await get(code);
    expect(response.statusCode).toBe(200);
    return CommuneRentsSchema.parse(response.json());
  };

  it('gives the apartment then the house rent of a commune cut into neighbourhoods, with the source date', async () => {
    expect(await rentsOf('31044')).toEqual({
      code: '31044',
      propertyTypes: [
        {
          propertyType: 'apartment',
          estimate: {
            rentPerSqm: 13.5358505647307,
            lowerPerSqm: 11.7483799475194,
            upperPerSqm: 15.5952779301632,
            scale: 'commune',
            reliability: 'reliable',
          },
        },
        {
          propertyType: 'house',
          estimate: {
            rentPerSqm: 14.9234547195791,
            lowerPerSqm: 11.7483799475194,
            upperPerSqm: 15.5952779301632,
            scale: 'commune',
            reliability: 'reliable',
          },
        },
      ],
      retrievedOn: '2026-11-20',
    });
  });

  it('has no estimate for a commune of one neighbourhood absent from the rent map', async () => {
    expect(await rentsOf('31411')).toEqual({
      code: '31411',
      propertyTypes: [
        { propertyType: 'apartment', estimate: null },
        { propertyType: 'house', estimate: null },
      ],
      retrievedOn: '2026-11-20',
    });
  });

  it('answers 404 for a commune of the rent map without neighbourhood', async () => {
    expect((await get('31999')).statusCode).toBe(404);
  });
});
