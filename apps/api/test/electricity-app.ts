import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { type Dwelling, DwellingSchema } from '@house-atlas/shared';
import { type NodePgDatabase, drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  buildingCharacteristics,
  buildingElectricity,
  energyDiagnosis,
} from '../src/db/schema.js';
import { type DiagnosisInsert, dpe } from './collective-app.js';
import { createTestDatabase } from './database.js';

const POINT = 'SRID=4326;POINT(1.45 43.6)';

export const COLLECTIVE_HOUSING = 'Résidentiel collectif';

export interface ElectricityGroup {
  id: string;
  usage?: string;
  buildings: { rnbId: string; addressIds: string[] }[];
  years?: { year: number; meterCount: number; consumption: number }[];
}

export interface ElectricitySeed {
  groups: ElectricityGroup[];
  diagnoses: DiagnosisInsert[];
}

let area = 30;

export const electricDpe = (
  id: string,
  fields: Partial<DiagnosisInsert>,
): DiagnosisInsert => {
  area += 1;
  return dpe(id, {
    livingArea: area,
    heatingEnergy: 'electricity',
    hotWaterEnergy: 'electricity',
    heatingSystem: 'individual',
    finalEnergy: 4000,
    ...fields,
  });
};

async function insert(db: NodePgDatabase, seed: ElectricitySeed) {
  const buildings = seed.groups.flatMap((group) =>
    group.buildings.map((found) => ({ ...found, group })),
  );
  const addressIds = new Set(buildings.flatMap((found) => found.addressIds));
  await db.insert(address).values(
    [...addressIds].map((id) => ({
      id,
      communeCode: '31044',
      street: 'Rue des Compteurs',
      city: 'Balma',
      parcelIds: [],
      geom: POINT,
    })),
  );
  await db.insert(building).values(
    buildings.map(({ rnbId }) => ({
      rnbId,
      status: 'constructed',
      geom: POINT,
    })),
  );
  await db
    .insert(buildingAddress)
    .values(
      buildings.flatMap(({ rnbId, addressIds: ids }) =>
        ids.map((addressId) => ({ rnbId, addressId })),
      ),
    );
  await db.insert(buildingCharacteristics).values(
    buildings.map(({ rnbId, group }) => ({
      rnbId,
      groupId: group.id,
      groupBuildingCount: group.buildings.length,
      usage: group.usage ?? COLLECTIVE_HOUSING,
      dwellingCount: 20,
    })),
  );
  const years = seed.groups.flatMap(({ id, years: rows = [] }) =>
    rows.map((row) => ({ groupId: id, ...row })),
  );
  await db.insert(buildingElectricity).values(years);
  await db.insert(energyDiagnosis).values(seed.diagnoses);
}

export interface ElectricityApp {
  dwellingOf: (addressId: string) => Promise<Dwelling>;
  close: () => Promise<void>;
}

export async function startElectricityApp(
  seed: ElectricitySeed,
): Promise<ElectricityApp> {
  const database = await createTestDatabase();
  const db = drizzle(database.url);
  await insert(db, seed);
  await db.$client.end();
  process.env['DATABASE_URL'] = database.url;
  const { AppModule } = await import('../src/app.module.js');
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication<NestNodeApplication>(
    new NodeAdapter(),
  );
  await app.init();
  return {
    dwellingOf: async (addressId) => {
      const response = await app.inject({
        method: 'GET',
        url: `/dwellings/${addressId}`,
      });
      expect(response.statusCode).toBe(200);
      return DwellingSchema.parse(response.json());
    },
    close: async () => {
      await app.close();
      await database.drop();
    },
  };
}
