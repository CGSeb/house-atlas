import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AddressSearchResponseSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { address, building, buildingAddress } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const point = (lon: number, lat: number) => `SRID=4326;POINT(${lon} ${lat})`;

const place = (id: string, number: string, street: string, lon: number) => ({
  id,
  communeCode: '31044',
  number,
  street,
  postcode: '31130',
  city: 'Balma',
  parcelIds: [],
  geom: point(lon, 43.614),
});

async function fillTerritory(url: string): Promise<void> {
  const db = drizzle(url);
  await db
    .insert(address)
    .values([
      place('31044_0500_00003', '3', 'Rue Saint-Jean', 1.49),
      place('31044_0510_00005', '5', 'Rue Sainte-Anne', 1.491),
      place('31044_0520_00012', '12', 'Che de la Plaine', 1.492),
      place('31044_0329_00002', '2', 'Rue Floréal', 1.4934),
      place('31044_0329_00002_bis', '2 bis', 'Rue Floréal', 1.4935),
    ]);
  await db.insert(building).values({
    rnbId: 'FLOREAL00002',
    status: 'constructed',
    geom: point(1.4934, 43.614),
  });
  await db
    .insert(buildingAddress)
    .values({ rnbId: 'FLOREAL00002', addressId: '31044_0329_00002' });
  await db.$client.end();
}

describe('GET /addresses/search in a territory (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    await fillTerritory(database.url);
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

  const search = async (query: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/addresses/search?q=${encodeURIComponent(query)}`,
    });
    expect(response.statusCode).toBe(200);
    return AddressSearchResponseSchema.parse(response.json()).suggestions;
  };

  const labelsOf = async (query: string): Promise<string[]> =>
    (await search(query)).map(({ label }) => label);

  it.each([
    ['st jean', '3 Rue Saint-Jean, 31130 Balma'],
    ['ste anne', '5 Rue Sainte-Anne, 31130 Balma'],
    ['chemin de la plaine', '12 Che de la Plaine, 31130 Balma'],
  ])('reads %s as the stored word', async (query, label) => {
    expect(await labelsOf(query)).toEqual([label]);
  });

  it('reads a number glued to its suffix as the house number', async () => {
    expect(await labelsOf('2bis rue floreal')).toEqual([
      '2 bis Rue Floréal, 31130 Balma',
    ]);
  });

  it('reads a leading number as the house number, never as the postcode', async () => {
    expect(await labelsOf('2 rue floreal')).toEqual([
      '2 Rue Floréal, 31130 Balma',
      '2 bis Rue Floréal, 31130 Balma',
    ]);
    expect(await labelsOf('31 rue floreal')).toEqual([]);
  });

  it('gives the position of the address and the building it belongs to', async () => {
    const [found, withoutBuilding] = await search('2 rue floreal');

    expect(found).toEqual({
      id: '31044_0329_00002',
      label: '2 Rue Floréal, 31130 Balma',
      rnbId: 'FLOREAL00002',
      longitude: 1.4934,
      latitude: 43.614,
    });
    expect(withoutBuilding?.rnbId).toBeNull();
  });
});
