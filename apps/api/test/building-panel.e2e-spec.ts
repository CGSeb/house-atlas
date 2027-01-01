import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { BuildingSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  energyDiagnosis,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const POINT = 'SRID=4326;POINT(1.4956 43.6143)';

const place = (id: string, number: string, street: string) => ({
  id,
  communeCode: '31044',
  number,
  street,
  postcode: '31130',
  city: 'Balma',
  parcelIds: [],
  geom: POINT,
});

const diagnosis = (
  id: string,
  issuedOn: string,
  energyLabel: string | null,
  constructionYear: number,
) => ({
  id,
  communeCode: '31044',
  issuedOn,
  energyLabel,
  constructionYear,
  addressId: '31044_0329_00014',
  rnbId: 'FLOREAL00001',
});

describe('GET /buildings/:rnbId of the territory (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db
      .insert(address)
      .values([
        place('31044_0329_00014', '14', 'Rue Floréal'),
        place('31044_0329_00002_bis', '2 bis', 'Rue Floréal'),
        place('31044_0329_00002', '2', 'Rue Floréal'),
        place('31044_0695_00030', '30', 'Avenue de la Plaine'),
      ]);
    await db.insert(building).values(
      ['FLOREAL00001', 'NOADDRESS001'].map((rnbId) => ({
        rnbId,
        status: 'constructed',
        geom: POINT,
      })),
    );
    await db
      .insert(buildingAddress)
      .values(
        [
          '31044_0329_00014',
          '31044_0329_00002_bis',
          '31044_0329_00002',
          '31044_0695_00030',
        ].map((addressId) => ({ rnbId: 'FLOREAL00001', addressId })),
      );
    await db.insert(energyDiagnosis).values([
      diagnosis('2131E0000001C', '2021-09-01', 'C', 1990),
      diagnosis('2331E0000002D', '2023-03-01', 'D', 2000),
      diagnosis('2431E0000003X', '2024-05-01', null, 2010),
      {
        ...diagnosis('2531N0000004A', '2025-04-17', 'A', 2024),
        rnbId: null,
        isNew: true,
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

  const buildingOf = async (rnbId: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/buildings/${rnbId}`,
    });
    expect(response.statusCode).toBe(200);
    return BuildingSchema.parse(response.json());
  };

  it('takes the labels of the latest labelled diagnosis of the building, not one known by its address only', async () => {
    const found = await buildingOf('FLOREAL00001');

    expect(found).toMatchObject({
      rnbId: 'FLOREAL00001',
      energyLabel: 'D',
      constructionYear: 2000,
    });
  });

  it('lists the addresses of the building in reading order, the first one leading to its sheet', async () => {
    const found = await buildingOf('FLOREAL00001');

    expect(found.addresses.map(({ label }) => label)).toEqual([
      '30 Avenue de la Plaine, 31130 Balma',
      '2 Rue Floréal, 31130 Balma',
      '2 bis Rue Floréal, 31130 Balma',
      '14 Rue Floréal, 31130 Balma',
    ]);
    expect(found.addresses[0]).toMatchObject({
      id: '31044_0695_00030',
      rnbId: 'FLOREAL00001',
      longitude: 1.4956,
      latitude: 43.6143,
    });
  });

  it('has no label, year nor address for a building without any', async () => {
    expect(await buildingOf('NOADDRESS001')).toEqual({
      rnbId: 'NOADDRESS001',
      energyLabel: null,
      constructionYear: null,
      height: null,
      levelCount: null,
      diagnosisDate: null,
      usage: null,
      addresses: [],
    });
  });
});
