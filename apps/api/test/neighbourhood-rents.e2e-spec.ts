import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { NeighbourhoodRentsSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { communeRent, irisZone, sourceExtract } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number, south: number): string => {
  const [east, north] = [west + 0.1, south + 0.1];
  return `SRID=4326;MULTIPOLYGON(((${west} ${south}, ${east} ${south}, ${east} ${north}, ${west} ${north}, ${west} ${south})))`;
};

const zone = (code: string, west: number) => ({
  code,
  communeCode: code.slice(0, 5),
  name: `Quartier ${code}`,
  kind: 'H',
  geom: square(west, 43),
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

describe('GET /neighbourhoods/:code/rents (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db
      .insert(irisZone)
      .values([
        zone('310440103', 1),
        zone('314110000', 2),
        zone('310010000', 3),
        zone('319990000', 4),
      ]);
    await db.insert(communeRent).values([
      rent('31044', 'apartment'),
      rent('31044', 'house', {
        rentPerSqm: 14.9234547195791,
        lowerPerSqm: 11.4391283542438,
        upperPerSqm: 19.4690971086711,
        listings: 418,
        adjustedR2: 0.742397884321916,
      }),
      rent('31411', 'apartment', { scale: 'maille', listings: 28 }),
      rent('31411', 'house', { scale: 'EPCI', listings: 120, adjustedR2: 0.4 }),
      rent('31001', 'house', { listings: 40, adjustedR2: 0.3 }),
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
    app.inject({ method: 'GET', url: `/neighbourhoods/${code}/rents` });

  const rentsOf = async (code: string) => {
    const response = await get(code);
    expect(response.statusCode).toBe(200);
    return NeighbourhoodRentsSchema.parse(response.json());
  };

  it('gives the apartment then the house rent of the commune, with their range and source date', async () => {
    expect(await rentsOf('310440103')).toEqual({
      code: '310440103',
      communeCode: '31044',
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
            lowerPerSqm: 11.4391283542438,
            upperPerSqm: 19.4690971086711,
            scale: 'commune',
            reliability: 'reliable',
          },
        },
      ],
      retrievedOn: '2026-11-20',
    });
  });

  it('says when an estimate comes from nearby communes and is fragile', async () => {
    const { propertyTypes } = await rentsOf('314110000');

    expect(propertyTypes.map(({ estimate }) => estimate)).toMatchObject([
      { scale: 'nearbyCommunes', reliability: 'fewListings' },
      { scale: 'nearbyCommunes', reliability: 'poorFit' },
    ]);
  });

  it('has no estimate for a type the rent map lacks', async () => {
    const { propertyTypes } = await rentsOf('310010000');

    expect(propertyTypes).toMatchObject([
      { propertyType: 'apartment', estimate: null },
      { propertyType: 'house', estimate: { reliability: 'poorFit' } },
    ]);
  });

  it('has no estimate for a commune absent from the rent map', async () => {
    const { propertyTypes } = await rentsOf('319990000');

    expect(propertyTypes).toEqual([
      { propertyType: 'apartment', estimate: null },
      { propertyType: 'house', estimate: null },
    ]);
  });

  it('answers 404 for an IRIS code the territory does not hold', async () => {
    expect((await get('310449999')).statusCode).toBe(404);
  });

  it('refuses a code that is not an IRIS one', async () => {
    expect((await get('31044ABCD')).statusCode).toBe(400);
  });
});
