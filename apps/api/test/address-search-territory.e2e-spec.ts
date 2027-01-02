import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import {
  type AddressSuggestion,
  AddressSearchResponseSchema,
} from '@house-atlas/shared';
import { address } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

const point = (lon: number, lat: number) => `SRID=4326;POINT(${lon} ${lat})`;

interface Loaded {
  id: string;
  number: string | null;
  street: string;
  city: string;
}

describe('the suggestions follow the loaded territory (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;
  let writer: pg.Client;

  beforeAll(async () => {
    database = await createTestDatabase();
    writer = new pg.Client({ connectionString: database.url });
    await writer.connect();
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
    await writer.end();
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

  const labels = async (query: string): Promise<string[]> =>
    (await search(query)).map(({ label }) => label);

  const load = async (places: Loaded[]) => {
    const db = drizzle(database.url);
    await db.insert(address).values(
      places.map(({ id, number, street, city }) => ({
        id,
        communeCode: '31044',
        number,
        street,
        postcode: '31130',
        city,
        parcelIds: [],
        geom: point(1.49, 43.614),
      })),
    );
    await db.$client.end();
  };

  const empty = async () => writer.query('DELETE FROM address');

  it('answers with the addresses of the last state loaded', async () => {
    await load([
      {
        id: '31044_0500_00001',
        number: '3',
        street: 'Rue Saint-Jean',
        city: 'Balma',
      },
    ]);

    expect(await labels('rue')).toEqual(['3 Rue Saint-Jean, 31130 Balma']);

    await empty();
    expect(await labels('rue')).toEqual([]);

    await load([
      {
        id: '31044_0510_00002',
        number: '5',
        street: 'Rue des Tulles',
        city: 'Balma',
      },
    ]);
    expect(await labels('rue')).toEqual(['5 Rue des Tulles, 31130 Balma']);
    expect(await labels('saint')).toEqual([]);
  });

  it('answers with a changed address under its new name only', async () => {
    await empty();
    await load([
      {
        id: '31044_0500_00003',
        number: '12',
        street: 'Rue Floréal',
        city: 'Balma',
      },
    ]);

    expect(await labels('floreal')).toEqual(['12 Rue Floréal, 31130 Balma']);

    await writer.query(`UPDATE address SET street = 'Rue des Tulles'`);
    expect(await labels('floreal')).toEqual([]);
    expect(await labels('tulles')).toEqual(['12 Rue des Tulles, 31130 Balma']);
  });

  it('leaves no suggestion behind when an import is rolled back', async () => {
    await empty();

    await writer.query('BEGIN');
    await writer.query(
      `INSERT INTO address (id, commune_code, number, street, postcode, city, parcel_ids, geom)
       VALUES ('31044_0900_00001', '31044', '1', 'Ruefantôme', '31130', 'Balma', '{}', '${point(1.49, 43.614)}')`,
    );
    await writer.query('ROLLBACK');

    expect(await labels('fantome')).toEqual([]);
    expect(await search('rue')).toEqual([]);
  });

  it('reads a replaced territory with the buildings it links', async () => {
    await empty();
    await writer.query('DELETE FROM building_address');
    await writer.query('DELETE FROM building');
    await load([
      {
        id: '31044_0520_00012',
        number: '7',
        street: 'Rue neuve',
        city: 'Toulouse',
      },
    ]);
    await writer.query(
      `INSERT INTO building (rnb_id, status, geom) VALUES ('1K3ZEF251TEQ', 'constructed', '${point(1.49, 43.614)}')`,
    );
    await writer.query(
      `INSERT INTO building_address (rnb_id, address_id) VALUES ('1K3ZEF251TEQ', '31044_0520_00012')`,
    );

    expect(await search('rue neuve')).toEqual([
      {
        id: '31044_0520_00012',
        label: '7 Rue neuve, 31130 Toulouse',
        rnbId: '1K3ZEF251TEQ',
        longitude: 1.49,
        latitude: 43.614,
      },
    ]);
  });
});
