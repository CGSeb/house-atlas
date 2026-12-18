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

const POINT = 'SRID=4326;POINT(1.47 43.61)';

const BUILDINGS = {
  '31044_0002_00001': 'HERITAGE0001',
  '31044_0002_00002': 'HERITAGE0002',
  '31044_0002_00003': 'HERITAGE0003',
  '31044_0002_00004': 'HERITAGE0004',
  '31044_0002_00005': 'HERITAGE0005',
  '31044_0002_00006': 'HERITAGE0006',
} as const;

const NO_BUILDING = '31044_0002_00007';

type Characteristics = typeof buildingCharacteristics.$inferInsert;

const characteristics = (
  rnbId: string,
  heritage: Partial<Characteristics>,
): Characteristics => ({
  rnbId,
  groupId: `bdnb-bg-${rnbId}`,
  groupBuildingCount: 1,
  usage: 'Résidentiel individuel',
  constructionYear: 1890,
  wallMaterials: 'PIERRE',
  roofMaterials: 'TUILES',
  levelCount: 2,
  dwellingCount: 1,
  height: 7,
  condominiumId: null,
  isHistoricMonument: null,
  inMonumentSurroundings: null,
  hasPlanHeritage: null,
  historicMonumentName: null,
  historicMonumentDistance: null,
  ...heritage,
});

describe('GET /dwellings/:addressId heritage (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(address).values(
      [...Object.keys(BUILDINGS), NO_BUILDING].map((id) => ({
        id,
        communeCode: '31044',
        street: 'Rue du Château',
        city: 'Balma',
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
      characteristics('HERITAGE0001', {
        isHistoricMonument: true,
        inMonumentSurroundings: true,
        hasPlanHeritage: false,
        historicMonumentName: 'Château de Thégra',
        historicMonumentDistance: 0,
      }),
      characteristics('HERITAGE0002', {
        isHistoricMonument: false,
        inMonumentSurroundings: true,
        hasPlanHeritage: true,
        historicMonumentName: 'eglise saint-roch',
        historicMonumentDistance: 88,
      }),
      characteristics('HERITAGE0003', {
        isHistoricMonument: false,
        inMonumentSurroundings: true,
        hasPlanHeritage: false,
      }),
      characteristics('HERITAGE0004', {
        isHistoricMonument: false,
        inMonumentSurroundings: false,
        hasPlanHeritage: true,
      }),
      characteristics('HERITAGE0005', {
        isHistoricMonument: false,
        inMonumentSurroundings: false,
        hasPlanHeritage: false,
      }),
      characteristics('HERITAGE0006', {}),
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

  it('names a historic monument without its distance', async () => {
    const dwelling = await dwellingOf('31044_0002_00001');

    expect(dwelling.buildingDetails?.heritage).toEqual({
      monumentStatus: 'monument',
      monument: { name: 'Château de Thégra', distance: null },
      planHeritage: false,
    });
  });

  it('gives the monument 88 m away of a building the local plan also marks', async () => {
    const dwelling = await dwellingOf('31044_0002_00002');

    expect(dwelling.buildingDetails?.heritage).toEqual({
      monumentStatus: 'surroundings',
      monument: { name: 'eglise saint-roch', distance: 88 },
      planHeritage: true,
    });
  });

  it('has no monument for surroundings without a name or a distance', async () => {
    const dwelling = await dwellingOf('31044_0002_00003');

    expect(dwelling.buildingDetails?.heritage).toEqual({
      monumentStatus: 'surroundings',
      monument: null,
      planHeritage: false,
    });
  });

  it('describes a building only the local plan marks', async () => {
    const dwelling = await dwellingOf('31044_0002_00004');

    expect(dwelling.buildingDetails?.heritage).toEqual({
      monumentStatus: null,
      monument: null,
      planHeritage: true,
    });
  });

  it.each([
    ['three false indications', '31044_0002_00005'],
    ['five empty columns', '31044_0002_00006'],
  ])('has no heritage with %s', async (_case, addressId) => {
    const dwelling = await dwellingOf(addressId);

    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        usage: 'individualHousing',
        constructionYear: 1890,
        heritage: null,
      }),
    );
  });

  it('still has no building details for an address without a building', async () => {
    const dwelling = await dwellingOf(NO_BUILDING);

    expect(dwelling.address.rnbId).toBeNull();
    expect(dwelling.buildingDetails).toBeNull();
  });
});
