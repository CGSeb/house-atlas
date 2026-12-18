import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { DwellingSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  internetAccess,
  internetAddress,
  sourceExtract,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const POINT = 'SRID=4326;POINT(1.45 43.6)';

const ADDRESSES = {
  connected: '31044_0800_00001',
  partialFibre: '31044_0800_00002',
  withoutAccess: '31044_0800_00003',
  unknown: '31044_0800_00004',
  withoutOperator: '31044_0800_00005',
} as const;

type Key = keyof typeof ADDRESSES;

type AccessRow = typeof internetAccess.$inferInsert;

const access = (
  key: Key,
  technology: string,
  values: Partial<AccessRow> = {},
): AccessRow => ({
  addressId: ADDRESSES[key],
  technology,
  buildingCount: 1,
  downloadClass: 'THD1G',
  operators: ['Orange'],
  ...values,
});

describe('GET /dwellings/:addressId internet (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(address).values(
      Object.values(ADDRESSES).map((id) => ({
        id,
        communeCode: '31044',
        street: 'Rue des Fibres',
        city: 'Balma',
        parcelIds: [],
        geom: POINT,
      })),
    );
    await db
      .insert(building)
      .values({ rnbId: 'FIBRE0000001', status: 'constructed', geom: POINT });
    await db
      .insert(buildingAddress)
      .values({ rnbId: 'FIBRE0000001', addressId: ADDRESSES.connected });
    await db.insert(sourceExtract).values([
      { source: 'ban', retrievedOn: '2026-11-18' },
      { source: 'arcep', retrievedOn: '2026-12-18' },
    ]);
    await db.insert(internetAddress).values([
      { addressId: ADDRESSES.connected, buildingCount: 1 },
      { addressId: ADDRESSES.partialFibre, buildingCount: 2 },
      { addressId: ADDRESSES.withoutAccess, buildingCount: 1 },
      { addressId: ADDRESSES.withoutOperator, buildingCount: 1 },
    ]);
    await db.insert(internetAccess).values([
      access('connected', 'satellite', {
        downloadClass: 'THD100',
        operators: ['Starlink', 'Nordnet'],
      }),
      access('connected', 'copper', {
        downloadClass: 'HD3',
        operators: ['SFR', 'Orange'],
      }),
      access('connected', 'fixed4g', {
        downloadClass: 'THD30',
        operators: ['orange 4G', 'Bouygues Telecom'],
      }),
      access('connected', 'fibre', {
        operators: ['SFR', 'Free', 'Orange', 'Bouygues Telecom', 'Érable'],
      }),
      access('partialFibre', 'fibre'),
      access('partialFibre', 'satellite', {
        buildingCount: 2,
        downloadClass: 'HD05',
      }),
      access('withoutOperator', 'fixed4g', {
        downloadClass: 'BHD8',
        operators: [],
      }),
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

  const responseOf = (key: Key) =>
    app.inject({ method: 'GET', url: `/dwellings/${ADDRESSES[key]}` });

  const dwellingOf = async (key: Key) => {
    const response = await responseOf(key);
    expect(response.statusCode).toBe(200);
    return DwellingSchema.parse(response.json());
  };

  it('gives every access of the address, in technology order, with its operators in alphabetical order', async () => {
    const response = await responseOf('connected');

    expect(response.json<{ internet: unknown }>().internet).toEqual({
      buildingCount: 1,
      accesses: [
        {
          technology: 'fibre',
          buildingCount: 1,
          download: { min: 1000, max: null },
          operators: ['Bouygues Telecom', 'Érable', 'Free', 'Orange', 'SFR'],
        },
        {
          technology: 'copper',
          buildingCount: 1,
          download: { min: 2, max: 10 },
          operators: ['Orange', 'SFR'],
        },
        {
          technology: 'fixed4g',
          buildingCount: 1,
          download: { min: 20, max: 100 },
          operators: ['Bouygues Telecom', 'orange 4G'],
        },
        {
          technology: 'satellite',
          buildingCount: 1,
          download: { min: 100, max: 1000 },
          operators: ['Nordnet', 'Starlink'],
        },
      ],
    });
    expect(DwellingSchema.parse(response.json()).address.rnbId).toBe(
      'FIBRE0000001',
    );
  });

  it('says in how many buildings of the address each technology is offered, without a building attached', async () => {
    const dwelling = await dwellingOf('partialFibre');

    expect(dwelling.address.rnbId).toBeNull();
    expect(dwelling.buildingDetails).toBeNull();
    expect(dwelling.internet).toEqual({
      buildingCount: 2,
      accesses: [
        expect.objectContaining({ technology: 'fibre', buildingCount: 1 }),
        expect.objectContaining({
          technology: 'satellite',
          buildingCount: 2,
          download: { min: 0.512, max: 4 },
        }),
      ],
    });
  });

  it('gives no access to a known address without one, and nothing to an unknown address', async () => {
    expect((await dwellingOf('withoutAccess')).internet).toEqual({
      buildingCount: 1,
      accesses: [],
    });
    expect((await dwellingOf('unknown')).internet).toBeNull();
  });

  it('gives an empty operator list to an access without a known operator', async () => {
    expect((await dwellingOf('withoutOperator')).internet).toEqual({
      buildingCount: 1,
      accesses: [
        {
          technology: 'fixed4g',
          buildingCount: 1,
          download: { min: 6, max: 25 },
          operators: [],
        },
      ],
    });
  });

  it('dates the ARCEP extract like every loaded source', async () => {
    expect((await dwellingOf('unknown')).retrievedOn).toEqual({
      ban: '2026-11-18',
      arcep: '2026-12-18',
    });
  });
});
