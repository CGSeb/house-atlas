import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import {
  type AddressSuggestion,
  AddressSearchResponseSchema,
} from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { address, building, buildingAddress } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const point = (lon: number, lat: number) => `SRID=4326;POINT(${lon} ${lat})`;

type Row = [
  id: string,
  number: string | null,
  street: string,
  postcode: string | null,
  city: string,
  longitude: number,
];

const rows: Row[] = [
  ['31044_0500_00001', '3', 'Rue Saint-Jean', '31130', 'Balma', 1.49],
  ['31044_0500_00002', '5', 'Rue Sainte-Anne', '31130', 'Balma', 1.491],
  ['31044_0500_00003', '12', 'Che de la Plaine', '31130', 'Balma', 1.492],
  ['31044_0500_00004', '2 bis', 'Rue Floréal', '31130', 'Balma', 1.4934],
  ['31044_0500_00005', '2', 'Rue Floréal', '31130', 'Balma', 1.4935],
  ['31044_0500_00006', null, 'Lieu-dit Le Bourg', null, 'Pechbusque', 1.44],
  ['31044_0500_00007', '8', 'Rue des Fleurs', null, 'Balma', 1.5],
  ['31044_0500_00008', '1', 'Rue Cœurbleu', '31130', 'Balma', 1.51],
  ['31044_0500_00009', '2', 'Rue Bæking', '31130', 'Balma', 1.52],
  ['31044_0500_00010', '3', 'Rue Saint-Jean', '31000', 'Toulouse', 1.44],
  ['31044_0500_00011', '4', 'Rue des Fleurs', '31130', 'Balma', 1.53],
  ['31044_0500_00012', '6', 'Rue des Fleurs', '31130', 'Balma', 1.54],
  ['31044_0500_00013', '9', 'Rue des Fleurs', '31130', 'Balma', 1.55],
  ['31044_0500_00014', '10', 'Rue des Fleurs', '31130', 'Balma', 1.56],
];

const byId = (suggestions: AddressSuggestion[]) =>
  new Map(suggestions.map((suggestion) => [suggestion.id, suggestion]));

describe('the suggestions of a search (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(address).values(
      rows.map(([id, number, street, postcode, city, longitude]) => ({
        id,
        communeCode: '31044',
        number,
        street,
        postcode,
        city,
        parcelIds: [],
        geom: point(longitude, 43.614),
      })),
    );
    await db.insert(building).values([
      {
        rnbId: 'FLOREAL00002',
        status: 'constructed',
        geom: point(1.4934, 43.614),
      },
      {
        rnbId: 'FLEURS000001',
        status: 'constructed',
        geom: point(1.5, 43.614),
      },
    ]);
    await db.insert(buildingAddress).values([
      { rnbId: 'FLOREAL00002', addressId: '31044_0500_00004' },
      { rnbId: 'FLEURS000001', addressId: '31044_0500_00007' },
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

  const search = async (query: string): Promise<AddressSuggestion[]> => {
    const response = await app.inject({
      method: 'GET',
      url: `/addresses/search?q=${encodeURIComponent(query)}`,
    });
    expect(response.statusCode).toBe(200);
    return AddressSearchResponseSchema.parse(response.json()).suggestions;
  };

  const ids = async (query: string): Promise<string[]> =>
    (await search(query)).map(({ id }) => id);

  const labels = async (query: string): Promise<string[]> =>
    (await search(query)).map(({ label }) => label);

  it('gives eight suggestions at most, in reading order, for a common prefix', async () => {
    expect(await ids('rue')).toEqual([
      '31044_0500_00009',
      '31044_0500_00008',
      '31044_0500_00011',
      '31044_0500_00012',
      '31044_0500_00007',
      '31044_0500_00013',
      '31044_0500_00014',
      '31044_0500_00005',
    ]);
  });

  it('reads a homonym in another city as the same word', async () => {
    expect(await labels('3 rue saint jean')).toEqual([
      '3 Rue Saint-Jean, 31130 Balma',
      '3 Rue Saint-Jean, 31000 Toulouse',
    ]);
  });

  it('reads an accent, a ligature and an abbreviation as the stored words', async () => {
    expect(await labels('floreal')).toEqual([
      '2 Rue Floréal, 31130 Balma',
      '2 bis Rue Floréal, 31130 Balma',
    ]);
    expect(await ids('coeurbleu')).toEqual(['31044_0500_00008']);
    expect(await ids('bae')).toEqual(['31044_0500_00009']);
    expect(await ids('st jean')).toEqual([
      '31044_0500_00001',
      '31044_0500_00010',
    ]);
    expect(await ids('ste anne')).toEqual(['31044_0500_00002']);
    expect(await ids('chemin de la plaine')).toEqual(['31044_0500_00003']);
  });

  it('reads a number glued to its suffix as the house number', async () => {
    expect(await ids('2bis rue floreal')).toEqual(['31044_0500_00004']);
    expect(await ids('2 bis rue floreal')).toEqual(['31044_0500_00004']);
  });

  it('reads a leading number as the house number, never as the postcode', async () => {
    expect(await ids('31 rue floreal')).toEqual([]);
    expect((await ids('31130 balma')).length).toBeGreaterThan(0);
  });

  it('leaves out the parts an address does not have', async () => {
    expect(await search('bourg')).toEqual([
      {
        id: '31044_0500_00006',
        label: 'Lieu-dit Le Bourg, Pechbusque',
        rnbId: null,
        longitude: 1.44,
        latitude: 43.614,
      },
    ]);
  });

  it('gives the building of an address and nothing for one without it', async () => {
    const found = byId(await search('rue des fleurs'));

    expect(found.get('31044_0500_00007')?.rnbId).toBe('FLEURS000001');
    expect(found.get('31044_0500_00011')?.rnbId).toBeNull();
  });

  it('gives the nearest building, and the smallest identifier when two are equidistant', async () => {
    const db = drizzle(database.url);
    await db.insert(building).values([
      {
        rnbId: 'AAAAB000001',
        status: 'constructed',
        geom: point(1.4934, 43.614),
      },
      {
        rnbId: 'FLOREAL00003',
        status: 'constructed',
        geom: point(1.4934, 43.614),
      },
      {
        rnbId: 'NEAR0000001',
        status: 'constructed',
        geom: point(1.53, 43.614),
      },
      { rnbId: 'FAR00000001', status: 'constructed', geom: point(1.9, 44.1) },
    ]);
    await db.insert(buildingAddress).values([
      { rnbId: 'AAAAB000001', addressId: '31044_0500_00004' },
      { rnbId: 'FLOREAL00003', addressId: '31044_0500_00004' },
      { rnbId: 'NEAR0000001', addressId: '31044_0500_00011' },
      { rnbId: 'FAR00000001', addressId: '31044_0500_00011' },
    ]);
    await db.$client.end();

    expect(
      byId(await search('2 rue floreal')).get('31044_0500_00004')?.rnbId,
    ).toBe('AAAAB000001');
    expect(
      byId(await search('rue des fleurs')).get('31044_0500_00011')?.rnbId,
    ).toBe('NEAR0000001');
  });

  it('refuses a query outside the accepted length and answers an empty one', async () => {
    const status = async (query: string) =>
      (await app.inject({ method: 'GET', url: `/addresses/search?q=${query}` }))
        .statusCode;

    expect(await status('abc')).toBe(200);
    expect(await status('%20abc%20')).toBe(200);
    expect(await status('ab')).toBe(400);
    expect(await status('a'.repeat(120))).toBe(200);
    expect(await status('a'.repeat(121))).toBe(400);
    expect(await status('---')).toBe(200);
    expect(await status('zzz')).toBe(200);
    expect(await ids('zzz')).toEqual([]);
  });
});
