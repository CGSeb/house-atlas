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
  '31044_0001_00001': 'RENEWABLE001',
  '31044_0001_00002': 'RENEWABLE002',
  '31044_0001_00003': 'RENEWABLE003',
  '31044_0001_00004': 'RENEWABLE004',
  '31044_0001_00005': 'RENEWABLE005',
} as const;

const NO_BUILDING = '31044_0001_00006';

type Characteristics = typeof buildingCharacteristics.$inferInsert;

const NO_POTENTIAL = {
  solarThermalFavourable: null,
  probeGeothermalFavourable: null,
  probeMinorGeothermal: null,
  aquiferGeothermalFavourable: null,
  aquiferMinorGeothermal: null,
  aquiferGeothermalPotential: null,
  aquiferWellSpace: null,
};

const characteristics = (
  rnbId: string,
  potential: Partial<Characteristics>,
): Characteristics => ({
  rnbId,
  groupId: `bdnb-bg-${rnbId}`,
  groupBuildingCount: 1,
  usage: 'Résidentiel individuel',
  constructionYear: 1980,
  wallMaterials: null,
  roofMaterials: null,
  levelCount: 1,
  dwellingCount: 1,
  height: 4,
  condominiumId: null,
  ...NO_POTENTIAL,
  ...potential,
});

describe('GET /dwellings/:addressId renewable potential (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(address).values(
      [...Object.keys(BUILDINGS), NO_BUILDING].map((id) => ({
        id,
        communeCode: '31044',
        street: 'Rue du Soleil',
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
      characteristics('RENEWABLE001', {
        solarThermalFavourable: true,
        probeGeothermalFavourable: true,
        probeMinorGeothermal: 'eligible',
        aquiferGeothermalFavourable: true,
        aquiferMinorGeothermal: 'eligible',
        aquiferGeothermalPotential: 'medium',
        aquiferWellSpace: true,
      }),
      characteristics('RENEWABLE002', {
        solarThermalFavourable: false,
        probeGeothermalFavourable: true,
        probeMinorGeothermal: 'ineligible',
        aquiferGeothermalFavourable: false,
        aquiferMinorGeothermal: 'expertOpinion',
        aquiferGeothermalPotential: 'high',
        aquiferWellSpace: false,
      }),
      characteristics('RENEWABLE003', {
        solarThermalFavourable: true,
        probeGeothermalFavourable: false,
        probeMinorGeothermal: 'expertOpinion',
        aquiferGeothermalFavourable: false,
        aquiferMinorGeothermal: 'expertOpinion',
        aquiferGeothermalPotential: 'unstudied',
        aquiferWellSpace: true,
      }),
      characteristics('RENEWABLE004', {}),
      characteristics('RENEWABLE005', {
        aquiferGeothermalFavourable: false,
        aquiferGeothermalPotential: null,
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

  it('describes a building favourable to all three', async () => {
    const dwelling = await dwellingOf('31044_0001_00001');

    expect(dwelling.buildingDetails?.renewablePotential).toEqual({
      solarThermal: { verdict: 'favourable' },
      probeGeothermal: { verdict: 'favourable', minorGeothermal: 'eligible' },
      aquiferGeothermal: {
        verdict: 'favourable',
        minorGeothermal: 'eligible',
        potential: 'medium',
        wellSpace: true,
      },
    });
  });

  it('says what an unfavourable aquifer lacks and keeps an ineligible probe', async () => {
    const dwelling = await dwellingOf('31044_0001_00002');

    expect(dwelling.buildingDetails?.renewablePotential).toEqual({
      solarThermal: { verdict: 'unfavourable' },
      probeGeothermal: { verdict: 'favourable', minorGeothermal: 'ineligible' },
      aquiferGeothermal: {
        verdict: 'unfavourable',
        minorGeothermal: 'expertOpinion',
        potential: 'high',
        wellSpace: false,
      },
    });
  });

  it('gives an aquifer in an unstudied zone an unknown verdict', async () => {
    const dwelling = await dwellingOf('31044_0001_00003');

    expect(dwelling.buildingDetails?.renewablePotential).toEqual({
      solarThermal: { verdict: 'favourable' },
      probeGeothermal: {
        verdict: 'unfavourable',
        minorGeothermal: 'expertOpinion',
      },
      aquiferGeothermal: {
        verdict: 'unknown',
        minorGeothermal: 'expertOpinion',
        potential: 'unstudied',
        wellSpace: true,
      },
    });
  });

  it('judges an unfavourable aquifer without a potential unfavourable', async () => {
    const dwelling = await dwellingOf('31044_0001_00005');

    expect(dwelling.buildingDetails?.renewablePotential).toEqual({
      solarThermal: { verdict: null },
      probeGeothermal: { verdict: null, minorGeothermal: null },
      aquiferGeothermal: {
        verdict: 'unfavourable',
        minorGeothermal: null,
        potential: null,
        wellSpace: null,
      },
    });
  });

  it('has no potential for a BDNB building without any indication', async () => {
    const dwelling = await dwellingOf('31044_0001_00004');

    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        usage: 'individualHousing',
        renewablePotential: null,
      }),
    );
  });

  it('still has no building details for an address without a building', async () => {
    const dwelling = await dwellingOf(NO_BUILDING);

    expect(dwelling.address.rnbId).toBeNull();
    expect(dwelling.buildingDetails).toBeNull();
  });
});
