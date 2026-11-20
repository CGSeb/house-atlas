import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { NearbyServicesSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { address, amenity, school, transitStop } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const HOME = '31044_0001_00001';
const REMOTE = '31044_0002_00001';
const ORIGIN = { lon: 1.5, lat: 43.6 };
const METERS_PER_DEGREE = 111_195.08;

const north = (meters: number, from = ORIGIN): string =>
  `SRID=4326;POINT(${from.lon} ${from.lat + meters / METERS_PER_DEGREE})`;

const home = {
  communeCode: '31044',
  street: 'Rue Floréal',
  city: 'Balma',
  parcelIds: [],
};

describe('GET /dwellings/:addressId/services (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(address).values([
      { ...home, id: HOME, geom: north(0) },
      { ...home, id: REMOTE, geom: north(0, { lon: 3, lat: 45 }) },
    ]);
    await db.insert(amenity).values([
      { id: 'B207-1', service: 'bakery', geom: north(450) },
      { id: 'B207-2', service: 'bakery', geom: north(820) },
      { id: 'B207-3', service: 'bakery', geom: north(990) },
      { id: 'B207-4', service: 'bakery', geom: north(1500) },
      { id: 'D307-1', service: 'pharmacy', geom: north(5100) },
      {
        id: 'E109-1',
        service: 'trainStation',
        name: 'Montrabé',
        geom: north(4300),
      },
    ]);
    await db.insert(school).values([
      {
        id: '0311330C',
        service: 'middleSchool',
        name: 'Collège Jean Rostand',
        sector: 'public',
        geom: north(1100),
      },
      {
        id: '0310001A',
        service: 'middleSchool',
        name: 'Collège Les Pins',
        sector: 'privateOutsideContract',
        geom: north(2000),
      },
    ]);
    await db.insert(transitStop).values([
      {
        id: 'stop_area:SA_13',
        name: 'Aérostiers',
        lines: ['51', '72', '83', '84'].map((name) => ({ mode: 'bus', name })),
        geom: north(210),
      },
      {
        id: 'stop_area:SA_1068',
        name: 'Balma-Gramont',
        lines: [
          { mode: 'metro', name: 'A' },
          { mode: 'bus', name: '51' },
        ],
        geom: north(1400),
      },
      {
        id: 'stop_area:SA_1',
        name: 'Montjoie',
        lines: [{ mode: 'tram', name: 'T1' }],
        geom: north(4900),
      },
    ]);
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

  const get = async (addressId: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/dwellings/${addressId}/services`,
    });
    return {
      response,
      services: () => NearbyServicesSchema.parse(response.json()),
    };
  };

  it('gives the nearest of each service, as the crow flies, and how many lie under 1 km', async () => {
    const { response, services } = await get(HOME);

    expect(response.statusCode).toBe(200);
    const { amenities } = services();
    expect(amenities.bakery.withinOneKm).toBe(3);
    expect(amenities.bakery.nearest?.distance).toBeCloseTo(450, 0);
    expect(amenities.bakery.nearest?.name).toBeNull();
    expect(amenities.trainStation.nearest).toMatchObject({ name: 'Montrabé' });
    expect(amenities.trainStation.nearest?.distance).toBeCloseTo(4300, 0);
  });

  it('names the nearest school with its sector', async () => {
    const { amenities } = (await get(HOME)).services();

    expect(amenities.middleSchool.withinOneKm).toBe(0);
    expect(amenities.middleSchool.nearest).toMatchObject({
      name: 'Collège Jean Rostand',
      sector: 'public',
    });
  });

  it('gives no nearest service beyond 5 km', async () => {
    const { amenities } = (await get(HOME)).services();

    expect(amenities.pharmacy).toEqual({ nearest: null, withinOneKm: 0 });
    expect(amenities.emergency).toEqual({ nearest: null, withinOneKm: 0 });
  });

  it('gives the nearest stop with its lines, then the nearest metro or tram station', async () => {
    const { stop, station } = (await get(HOME)).services();

    expect(stop).toMatchObject({
      id: 'stop_area:SA_13',
      name: 'Aérostiers',
      lines: ['51', '72', '83', '84'].map((name) => ({ mode: 'bus', name })),
    });
    expect(stop?.distance).toBeCloseTo(210, 0);
    expect(station).toMatchObject({
      name: 'Balma-Gramont',
      lines: [
        { mode: 'metro', name: 'A' },
        { mode: 'bus', name: '51' },
      ],
    });
    expect(station?.distance).toBeCloseTo(1400, 0);
  });

  it('says every service is missing far from all of them', async () => {
    const { amenities, stop, station } = (await get(REMOTE)).services();

    expect(
      Object.values(amenities).every(({ nearest }) => nearest === null),
    ).toBe(true);
    expect(stop).toBeNull();
    expect(station).toBeNull();
  });

  it('answers 404 for an address the territory does not hold', async () => {
    expect((await get('31044_9999_99999')).response.statusCode).toBe(404);
  });

  it('refuses an identifier that is not an address one', async () => {
    expect((await get('not-an-id')).response.statusCode).toBe(400);
  });
});
