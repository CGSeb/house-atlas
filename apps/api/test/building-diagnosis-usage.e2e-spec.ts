import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { BuildingSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  building,
  buildingCharacteristics,
  energyDiagnosis,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const diagnosis = (
  id: string,
  rnbId: string,
  issuedOn: string | null,
  energyLabel: string | null,
) => ({ id, rnbId, issuedOn, energyLabel });

const characteristics = (rnbId: string, usage: string | null) => ({
  rnbId,
  groupId: `group-${rnbId}`,
  groupBuildingCount: 1,
  usage,
});

const RNB_IDS = [
  'DATED0000001',
  'UNDATED00001',
  'NEWERNOLABEL',
  'NOLABEL00001',
  'NODPE0000001',
  'HOUSE0000001',
  'COLLECTIVE01',
  'UNKNOWNUSAGE',
  'NULLUSAGE001',
  'NOBDNB000001',
];

describe('diagnosis date and usage of GET /buildings/:rnbId (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(building).values(
      RNB_IDS.map((rnbId) => ({
        rnbId,
        status: 'constructed',
        geom: 'SRID=4326;POINT(1.49565 43.61435)',
      })),
    );
    await db
      .insert(buildingCharacteristics)
      .values([
        characteristics('HOUSE0000001', 'Résidentiel individuel'),
        characteristics('COLLECTIVE01', 'Résidentiel collectif'),
        characteristics('UNKNOWNUSAGE', 'Autre usage'),
        characteristics('NULLUSAGE001', null),
      ]);
    await db
      .insert(energyDiagnosis)
      .values([
        diagnosis('2331E0000001D', 'DATED0000001', '2023-03-01', 'D'),
        diagnosis('2331E0000002D', 'UNDATED00001', null, 'D'),
        diagnosis('2131E0000003E', 'NEWERNOLABEL', '2021-09-01', 'E'),
        diagnosis('2431E0000004X', 'NEWERNOLABEL', '2024-05-01', null),
        diagnosis('2431E0000005X', 'NOLABEL00001', '2024-05-01', null),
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

  const get = async (rnbId: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/buildings/${rnbId}`,
    });
    expect(response.statusCode).toBe(200);
    return BuildingSchema.parse(response.json());
  };

  it.each([
    ['a dated diagnosis', 'DATED0000001', '2023-03-01', 'D'],
    ['a diagnosis with no date', 'UNDATED00001', null, 'D'],
    [
      'a newer diagnosis with no label after an older labelled one',
      'NEWERNOLABEL',
      '2021-09-01',
      'E',
    ],
    ['only a diagnosis with no label', 'NOLABEL00001', null, null],
    ['no diagnosis', 'NODPE0000001', null, null],
  ])(
    'gives the date of the diagnosis of the label of a building with %s',
    async (_, rnbId, diagnosisDate, energyLabel) => {
      const found = await get(rnbId);

      expect(found.diagnosisDate).toBe(diagnosisDate);
      expect(found.energyLabel).toBe(energyLabel);
    },
  );

  it.each([
    ['an individual housing', 'HOUSE0000001', 'individualHousing'],
    ['a collective housing', 'COLLECTIVE01', 'collectiveHousing'],
    ['a usage the sheet does not know', 'UNKNOWNUSAGE', null],
    ['no usage', 'NULLUSAGE001', null],
    ['no BDNB record', 'NOBDNB000001', null],
  ])('gives the usage of a building with %s', async (_, rnbId, usage) => {
    expect((await get(rnbId)).usage).toBe(usage);
  });
});
