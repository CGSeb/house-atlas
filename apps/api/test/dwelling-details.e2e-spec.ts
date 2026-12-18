import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { DwellingSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  buildingCharacteristics,
  condominium,
  energyDiagnosis,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const POINT = 'SRID=4326;POINT(1.47 43.61)';

const place = (id: string, communeCode: string) => ({
  id,
  communeCode,
  street: 'Rue du Luan',
  city: communeCode === '31044' ? 'Balma' : 'Pechbusque',
  parcelIds: [],
  geom: POINT,
});

const characteristics = (rnbId: string) => ({
  rnbId,
  groupId: `bdnb-bg-${rnbId}`,
  groupBuildingCount: 1,
  usage: 'Résidentiel individuel',
  constructionYear: 1995,
  wallMaterials: 'AGGLOMERE - BRIQUES',
  roofMaterials: 'TUILES',
  levelCount: 2,
  dwellingCount: 1,
  height: 5.2,
  condominiumId: null,
});

const diagnosis = (id: string, issuedOn: string, isNew: boolean) => ({
  id,
  communeCode: '31044',
  issuedOn,
  energyLabel: isNew ? 'B' : 'D',
  climateLabel: 'B',
  buildingType: 'appartement',
  constructionYear: isNew ? 2023 : 1990,
  livingArea: 60.7,
  addressId: '31044_0695_00023',
  rnbId: null,
  isNew,
});

describe('GET /dwellings/:addressId building details (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db
      .insert(address)
      .values([
        place('31411_0090_00010', '31411'),
        place('31044_0535_00007', '31044'),
        place('31044_0384_00115', '31044'),
        place('31044_0695_00023', '31044'),
        place('31411_0001_00001', '31411'),
      ]);
    await db.insert(building).values(
      ['29SEZFRXTAXT', 'FNAQG9CSMXXT', '2187F2EJQ6RM', 'D6F2A6M37DEM'].map(
        (rnbId) => ({
          rnbId,
          status: 'constructed',
          geom: POINT,
        }),
      ),
    );
    await db.insert(buildingAddress).values([
      { rnbId: '29SEZFRXTAXT', addressId: '31411_0090_00010' },
      { rnbId: 'FNAQG9CSMXXT', addressId: '31044_0535_00007' },
      { rnbId: '2187F2EJQ6RM', addressId: '31044_0384_00115' },
      { rnbId: 'D6F2A6M37DEM', addressId: '31411_0001_00001' },
    ]);
    await db.insert(buildingCharacteristics).values([
      characteristics('29SEZFRXTAXT'),
      {
        ...characteristics('FNAQG9CSMXXT'),
        groupBuildingCount: 3,
        usage: 'Résidentiel collectif',
        constructionYear: 2014,
        wallMaterials: 'INDETERMINE',
        roofMaterials: 'INDETERMINE',
        levelCount: 3,
        dwellingCount: 18,
        height: 9,
        condominiumId: 'AA2582104',
      },
      {
        ...characteristics('D6F2A6M37DEM'),
        usage: 'Dépendance',
        roofMaterials: 'ARDOISES - TUILES',
        levelCount: 4,
        height: 0.9,
        condominiumId: 'AA0000002',
      },
    ]);
    await db.insert(condominium).values({
      id: 'AA0000002',
      name: 'LES ARDOISES',
      lotCount: 4,
      dwellingLotCount: 2,
      parkingLotCount: 2,
      constructionPeriod: 'AVANT_1949',
      managerType: 'bénévole',
      mandate: 'Mandat expiré avec successeur déclaré',
    });
    await db.insert(condominium).values({
      id: 'AA2582104',
      name: 'BOTANICA',
      lotCount: 44,
      dwellingLotCount: 18,
      parkingLotCount: 26,
      constructionPeriod: 'A_COMPTER_DE_2011',
      managerType: 'professionnel',
      mandate: 'Mandat en cours',
    });
    await db
      .insert(energyDiagnosis)
      .values([
        diagnosis('2331N3783924E', '2023-11-07', true),
        diagnosis('2331E0000001A', '2023-01-10', false),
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

  it('describes a whole building without a condominium', async () => {
    const dwelling = await dwellingOf('31411_0090_00010');

    expect(dwelling.buildingDetails).toEqual({
      groupBuildingCount: 1,
      usage: 'individualHousing',
      constructionYear: 1995,
      wallMaterials: ['agglomerate', 'brick'],
      roofMaterials: ['tile'],
      levelCount: 2,
      height: 5.2,
      dwellingCount: 1,
      renewablePotential: null,
      electricity: null,
      heritage: null,
      socialHousing: null,
      heatNetwork: null,
    });
    expect(dwelling.condominium).toBeNull();
  });

  it('gives the registered condominium of a building, never its manager', async () => {
    const dwelling = await dwellingOf('31044_0535_00007');

    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        groupBuildingCount: 3,
        usage: 'collectiveHousing',
        wallMaterials: [],
        roofMaterials: [],
      }),
    );
    expect(dwelling.condominium).toEqual({
      id: 'AA2582104',
      name: 'BOTANICA',
      lotCount: 44,
      dwellingLotCount: 18,
      parkingLotCount: 26,
      constructionPeriod: 'since2011',
      managerType: 'professional',
      mandate: 'current',
    });
  });

  it('has no details for a building the BDNB does not hold', async () => {
    const dwelling = await dwellingOf('31044_0384_00115');

    expect(dwelling.address.rnbId).toBe('2187F2EJQ6RM');
    expect(dwelling.buildingDetails).toBeNull();
    expect(dwelling.condominium).toBeNull();
  });

  it('retains a new-build diagnosis like any other and counts it', async () => {
    const dwelling = await dwellingOf('31044_0695_00023');

    expect(dwelling.address.rnbId).toBeNull();
    expect(dwelling.buildingDetails).toBeNull();
    expect(dwelling.condominium).toBeNull();
    expect(dwelling.diagnosis).toEqual(
      expect.objectContaining({
        issuedOn: '2023-11-07',
        isNew: true,
        othersAtAddress: 1,
      }),
    );
    expect(dwelling.constructionYear).toBe(2023);
  });

  it('maps what the pilot lacks and drops a height under 1.5 m per level', async () => {
    const dwelling = await dwellingOf('31411_0001_00001');

    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        usage: 'outbuilding',
        roofMaterials: ['slate', 'tile'],
        levelCount: 4,
        height: null,
      }),
    );
    expect(dwelling.condominium).toEqual(
      expect.objectContaining({
        constructionPeriod: 'before1949',
        managerType: 'volunteer',
        mandate: 'expiredWithSuccessor',
      }),
    );
  });
});
