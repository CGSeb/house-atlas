import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { DwellingSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  parcel,
  parcelPermit,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const POINT = 'SRID=4326;POINT(1.45 43.6)';
const AREA =
  'SRID=4326;MULTIPOLYGON(((1.45 43.6,1.46 43.6,1.46 43.61,1.45 43.6)))';

const ADDRESSES = {
  complete: { id: '31044_0700_00001', parcelIds: ['31044000AA0001'] },
  ordered: { id: '31044_0700_00002', parcelIds: ['31044000AA0002'] },
  twoParcels: {
    id: '31044_0700_00003',
    parcelIds: ['31044000AA0003', '31044000AA0004'],
  },
  demolition: { id: '31044_0700_00004', parcelIds: ['31044000AA0005'] },
  uncadastred: { id: '31044_0700_00005', parcelIds: ['31044000ZZ9999'] },
  withoutPermit: { id: '31044_0700_00006', parcelIds: ['31044000AA0006'] },
  withoutParcel: { id: '31044_0700_00007', parcelIds: [] },
} as const;

type Key = keyof typeof ADDRESSES;

const addressId = (key: Key): string => ADDRESSES[key].id;

type PermitRow = typeof parcelPermit.$inferInsert;

const permit = (
  parcelId: string,
  permitNumber: string,
  values: Partial<PermitRow> = {},
): PermitRow => ({
  parcelId,
  permitNumber,
  kind: 'building',
  authorizedOn: '2021-03-04',
  nature: 'newConstruction',
  createdDwellingCount: 1,
  createdHousingArea: 120,
  createdPremisesArea: null,
  progress: 'completed',
  link: 'parcel',
  ...values,
});

const COMPLETE = {
  number: 'PC03104421C0001',
  kind: 'building',
  authorizedOn: '2021-03-04',
  nature: 'transformationWithExtension',
  createdDwellings: 2,
  createdHousingArea: 169,
  createdPremisesArea: 35,
  progress: 'started',
  link: 'address',
} as const;

describe('GET /dwellings/:addressId permits (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(address).values(
      Object.values(ADDRESSES).map(({ id, parcelIds }) => ({
        id,
        communeCode: '31044',
        street: 'Rue des Permis',
        city: 'Balma',
        parcelIds: [...parcelIds],
        geom: POINT,
      })),
    );
    await db.insert(parcel).values(
      Object.values(ADDRESSES)
        .flatMap(({ parcelIds }) => parcelIds)
        .filter((id) => id !== '31044000ZZ9999')
        .map((id) => ({ id, communeCode: '31044', area: 500, geom: AREA })),
    );
    await db
      .insert(building)
      .values({ rnbId: 'PERMIT000001', status: 'constructed', geom: POINT });
    await db
      .insert(buildingAddress)
      .values({ rnbId: 'PERMIT000001', addressId: addressId('complete') });
    await db.insert(parcelPermit).values([
      permit('31044000AA0001', COMPLETE.number, {
        nature: 'transformationWithExtension',
        createdDwellingCount: 2,
        createdHousingArea: 169,
        createdPremisesArea: 35,
        progress: 'started',
        link: 'address',
      }),
      permit('31044000AA0002', 'DP03104419C0009', { authorizedOn: null }),
      permit('31044000AA0002', 'PC03104422C0002', {
        authorizedOn: '2022-05-10',
      }),
      permit('31044000AA0002', 'PC03104422C0001', {
        authorizedOn: '2022-05-10',
      }),
      permit('31044000AA0002', 'PA03104423C0001', {
        kind: 'development',
        authorizedOn: '2023-01-02',
      }),
      permit('31044000AA0003', 'PC03104420C0003', { link: 'address' }),
      permit('31044000AA0004', 'PC03104420C0003', { link: 'parcel' }),
      permit('31044000AA0005', 'PD03104418C0001', {
        kind: 'demolition',
        authorizedOn: '2018-07-01',
        nature: null,
        createdDwellingCount: null,
        createdHousingArea: null,
        createdPremisesArea: null,
        progress: null,
      }),
      permit('31044000ZZ9999', 'DP03104424C0001', {
        kind: 'priorDeclaration',
        nature: 'extension',
        progress: 'authorized',
      }),
      permit('31044000AA9000', 'PC03104420C0099'),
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

  const dwellingOf = async (key: Key) => {
    const response = await app.inject({
      method: 'GET',
      url: `/dwellings/${addressId(key)}`,
    });
    expect(response.statusCode).toBe(200);
    return DwellingSchema.parse(response.json());
  };

  it('gives every value of a complete permit, beside the building of the address', async () => {
    const dwelling = await dwellingOf('complete');

    expect(dwelling.address.rnbId).toBe('PERMIT000001');
    expect(dwelling.permits).toEqual([COMPLETE]);
  });

  it('orders the permits by date, newest first, undated last, then by number', async () => {
    const dwelling = await dwellingOf('ordered');

    expect(dwelling.permits.map(({ number }) => number)).toEqual([
      'PA03104423C0001',
      'PC03104422C0001',
      'PC03104422C0002',
      'DP03104419C0009',
    ]);
    expect(dwelling.permits.at(-1)?.authorizedOn).toBeNull();
    expect(dwelling.permits[0]?.kind).toBe('development');
  });

  it('gives a permit of two parcels of the address once, linked by the parcel', async () => {
    const dwelling = await dwellingOf('twoParcels');

    expect(dwelling.permits).toEqual([
      expect.objectContaining({ number: 'PC03104420C0003', link: 'parcel' }),
    ]);
  });

  it('keeps every key of a demolition permit with empty optional values', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/dwellings/${addressId('demolition')}`,
    });

    expect(response.json()).toEqual(
      expect.objectContaining({
        permits: [
          {
            number: 'PD03104418C0001',
            kind: 'demolition',
            authorizedOn: '2018-07-01',
            nature: null,
            createdDwellings: null,
            createdHousingArea: null,
            createdPremisesArea: null,
            progress: null,
            link: 'parcel',
          },
        ],
      }),
    );
  });

  it('gives the permits of a parcel the cadastre does not hold, for an address without a building', async () => {
    const dwelling = await dwellingOf('uncadastred');

    expect(dwelling.address.rnbId).toBeNull();
    expect(dwelling.parcels).toEqual([{ id: '31044000ZZ9999', area: null }]);
    expect(dwelling.permits).toEqual([
      expect.objectContaining({
        number: 'DP03104424C0001',
        kind: 'priorDeclaration',
        nature: 'extension',
        progress: 'authorized',
      }),
    ]);
  });

  it('gives an empty list to an address without a permit or without a parcel', async () => {
    expect((await dwellingOf('withoutPermit')).permits).toEqual([]);
    expect((await dwellingOf('withoutParcel')).permits).toEqual([]);
  });

  it('adds the permits, then the internet access, after the other fields, whose order does not change', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/dwellings/${addressId('withoutParcel')}`,
    });

    expect(Object.keys(response.json<Record<string, unknown>>())).toEqual([
      'address',
      'diagnosis',
      'constructionYear',
      'buildingDetails',
      'condominium',
      'collective',
      'parcels',
      'iris',
      'retrievedOn',
      'permits',
      'internet',
    ]);
  });
});
