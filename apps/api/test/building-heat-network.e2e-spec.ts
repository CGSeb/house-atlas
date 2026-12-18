import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { DwellingSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  buildingCharacteristics,
  energyDiagnosis,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const POINT = 'SRID=4326;POINT(1.45 43.6)';

const BUILDINGS = {
  '31555_0004_00001': 'HEATNET00001',
  '31555_0004_00002': 'HEATNET00002',
  '31555_0004_00003': 'HEATNET00003',
  '31555_0004_00004': 'HEATNET00004',
  '31555_0004_00005': 'HEATNET00005',
  '31555_0004_00006': 'HEATNET00006',
  '31555_0004_00007': 'HEATNET00007',
  '31555_0004_00008': 'HEATNET00008',
} as const;

const NO_BUILDING = '31555_0004_00009';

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
  heatNetworkDistance: null,
  heatNetworkPlanned: null,
  inHeatNetworkPriorityArea: null,
  ...record,
});

async function insertRows(url: string): Promise<void> {
  const db = drizzle(url);
  await db.insert(address).values(
    [...Object.keys(BUILDINGS), NO_BUILDING].map((id) => ({
      id,
      communeCode: '31555',
      street: 'Rue des Chaufferies',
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
    characteristics('HEATNET00001', {
      heatNetworkDistance: 'connected',
      heatNetworkPlanned: false,
      inHeatNetworkPriorityArea: false,
    }),
    characteristics('HEATNET00002', {
      usage: 'Résidentiel individuel',
      dwellingCount: 1,
      heatNetworkDistance: 'under100m',
      heatNetworkPlanned: true,
      inHeatNetworkPriorityArea: false,
    }),
    characteristics('HEATNET00003', {
      heatNetworkDistance: 'under100m',
      heatNetworkPlanned: null,
      inHeatNetworkPriorityArea: false,
    }),
    characteristics('HEATNET00004', {
      heatNetworkDistance: 'over400m',
      heatNetworkPlanned: false,
      inHeatNetworkPriorityArea: true,
    }),
    characteristics('HEATNET00005', {
      heatNetworkDistance: 'over400m',
      heatNetworkPlanned: false,
      inHeatNetworkPriorityArea: false,
    }),
    characteristics('HEATNET00006', {
      heatNetworkPlanned: true,
      inHeatNetworkPriorityArea: true,
    }),
    characteristics('HEATNET00007', {
      heatNetworkPlanned: true,
      inHeatNetworkPriorityArea: false,
    }),
    characteristics('HEATNET00008', {}),
  ]);
  await db.insert(energyDiagnosis).values({
    id: '2531E0000000H',
    addressId: '31555_0004_00008',
    rnbId: 'HEATNET00008',
    issuedOn: '2025-03-01',
    energyLabel: 'C',
    climateLabel: 'C',
    heatingEnergy: 'heatNetwork',
  });
  await db.$client.end();
}

describe('GET /dwellings/:addressId heat network (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    await insertRows(database.url);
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

  it('gives a building connected to an existing heat network', async () => {
    const dwelling = await dwellingOf('31555_0004_00001');

    expect(dwelling.buildingDetails?.heatNetwork).toEqual({
      distance: 'connected',
      planned: false,
      priorityArea: false,
    });
  });

  it('gives a house less than 100 m from a planned network, whatever its usage', async () => {
    const dwelling = await dwellingOf('31555_0004_00002');

    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        usage: 'individualHousing',
        heatNetwork: {
          distance: 'under100m',
          planned: true,
          priorityArea: false,
        },
      }),
    );
  });

  it('leaves an empty network state unknown', async () => {
    const dwelling = await dwellingOf('31555_0004_00003');

    expect(dwelling.buildingDetails?.heatNetwork).toEqual({
      distance: 'under100m',
      planned: null,
      priorityArea: false,
    });
  });

  it('keeps a building over 400 m away only in a priority area', async () => {
    const inArea = await dwellingOf('31555_0004_00004');
    const outside = await dwellingOf('31555_0004_00005');

    expect(inArea.buildingDetails?.heatNetwork).toEqual({
      distance: 'over400m',
      planned: false,
      priorityArea: true,
    });
    expect(outside.buildingDetails).toEqual(
      expect.objectContaining({ heatNetwork: null }),
    );
  });

  it('keeps an empty distance only in a priority area', async () => {
    const inArea = await dwellingOf('31555_0004_00006');
    const outside = await dwellingOf('31555_0004_00007');

    expect(inArea.buildingDetails?.heatNetwork).toEqual({
      distance: null,
      planned: true,
      priorityArea: true,
    });
    expect(outside.buildingDetails).toEqual(
      expect.objectContaining({ heatNetwork: null }),
    );
  });

  it('has no heat network with three empty columns, even with a diagnosis heated by one', async () => {
    const dwelling = await dwellingOf('31555_0004_00008');

    expect(dwelling.diagnosis?.details.heating.energy).toBe('heatNetwork');
    expect(dwelling.buildingDetails).toEqual(
      expect.objectContaining({
        usage: 'collectiveHousing',
        dwellingCount: 40,
        heatNetwork: null,
      }),
    );
  });

  it('still has no building details for an address without a building', async () => {
    const dwelling = await dwellingOf(NO_BUILDING);

    expect(dwelling.address.rnbId).toBeNull();
    expect(dwelling.buildingDetails).toBeNull();
  });
});
