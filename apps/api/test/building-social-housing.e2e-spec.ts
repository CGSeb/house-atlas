import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { DwellingSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  buildingCharacteristics,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const POINT = 'SRID=4326;POINT(1.45 43.6)';

const BUILDINGS = {
  '31555_0003_00001': 'SOCIAL000001',
  '31555_0003_00002': 'SOCIAL000002',
  '31555_0003_00003': 'SOCIAL000003',
  '31555_0003_00004': 'SOCIAL000004',
  '31555_0003_00005': 'SOCIAL000005',
  '31555_0003_00006': 'SOCIAL000006',
} as const;

const NO_BUILDING = '31555_0003_00007';

type Characteristics = typeof buildingCharacteristics.$inferInsert;

const characteristics = (
  rnbId: string,
  record: Partial<Characteristics>,
): Characteristics => ({
  rnbId,
  groupId: `bdnb-bg-${rnbId}`,
  groupBuildingCount: 1,
  usage: 'Résidentiel collectif',
  constructionYear: 1972,
  wallMaterials: 'BETON',
  roofMaterials: 'TUILES',
  levelCount: 5,
  dwellingCount: 40,
  height: 15,
  condominiumId: null,
  socialDwellingCount: null,
  hasAccessibleSocialDwelling: null,
  ...record,
});

describe('GET /dwellings/:addressId social housing (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(address).values(
      [...Object.keys(BUILDINGS), NO_BUILDING].map((id) => ({
        id,
        communeCode: '31555',
        street: 'Rue des Bailleurs',
        city: 'Toulouse',
        parcelIds: [],
        geom: POINT,
      })),
    );
    await db.insert(building).values(
      Object.values(BUILDINGS).map((rnbId) => ({
        rnbId,
        status: 'constructed',
        geom: POINT,
      })),
    );
    await db.insert(buildingAddress).values(
      Object.entries(BUILDINGS).map(([addressId, rnbId]) => ({
        rnbId,
        addressId,
      })),
    );
    await db.insert(buildingCharacteristics).values([
      characteristics('SOCIAL000001', {
        dwellingCount: 12,
        socialDwellingCount: 12,
        hasAccessibleSocialDwelling: true,
      }),
      characteristics('SOCIAL000002', {
        usage: 'Résidentiel individuel',
        groupBuildingCount: 6,
        dwellingCount: 6,
        socialDwellingCount: 6,
        hasAccessibleSocialDwelling: false,
      }),
      characteristics('SOCIAL000003', {
        socialDwellingCount: 20,
        hasAccessibleSocialDwelling: null,
      }),
      characteristics('SOCIAL000004', {
        usage: 'Tertiaire & Autres',
        dwellingCount: 8,
        socialDwellingCount: 15,
        hasAccessibleSocialDwelling: true,
      }),
      characteristics('SOCIAL000005', {}),
      characteristics('SOCIAL000006', {
        dwellingCount: null,
        socialDwellingCount: 2,
        hasAccessibleSocialDwelling: false,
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

  const dwellingOf = async (addressId: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/dwellings/${addressId}`,
    });
    expect(response.statusCode).toBe(200);
    return DwellingSchema.parse(response.json());
  };

  it('counts the 12 social dwellings of a building with an accessible one', async () => {
    const dwelling = await dwellingOf('31555_0003_00001');

    expect(dwelling.buildingDetails?.socialHousing).toEqual({
      dwellingCount: 12,
      hasAccessibleDwelling: true,
    });
  });

  it('gives a group of houses without an accessible dwelling', async () => {
    const dwelling = await dwellingOf('31555_0003_00002');

    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        usage: 'individualHousing',
        socialHousing: { dwellingCount: 6, hasAccessibleDwelling: false },
      }),
    );
  });

  it('leaves an empty accessibility unknown', async () => {
    const dwelling = await dwellingOf('31555_0003_00003');

    expect(dwelling.buildingDetails?.socialHousing).toEqual({
      dwellingCount: 20,
      hasAccessibleDwelling: null,
    });
  });

  it('returns a count above the dwelling count as it is, whatever the usage', async () => {
    const dwelling = await dwellingOf('31555_0003_00004');

    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        usage: 'tertiary',
        dwellingCount: 8,
        socialHousing: { dwellingCount: 15, hasAccessibleDwelling: true },
      }),
    );
  });

  it('gives the count of a building with an unknown dwelling count', async () => {
    const dwelling = await dwellingOf('31555_0003_00006');

    expect(dwelling.buildingDetails?.socialHousing).toEqual({
      dwellingCount: 2,
      hasAccessibleDwelling: false,
    });
  });

  it('has no social housing with two empty columns', async () => {
    const dwelling = await dwellingOf('31555_0003_00005');

    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        usage: 'collectiveHousing',
        dwellingCount: 40,
        socialHousing: null,
      }),
    );
  });

  it('still has no building details for an address without a building', async () => {
    const dwelling = await dwellingOf(NO_BUILDING);

    expect(dwelling.address.rnbId).toBeNull();
    expect(dwelling.buildingDetails).toBeNull();
  });
});
