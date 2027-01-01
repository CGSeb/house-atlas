import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import {
  type DiagnosisDetails,
  type Dwelling,
  type DwellingCollective,
  DwellingSchema,
} from '@house-atlas/shared';
import { type NodePgDatabase, drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  buildingCharacteristics,
  energyDiagnosis,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const POINT = 'SRID=4326;POINT(1.44 43.6)';

export type DiagnosisInsert = typeof energyDiagnosis.$inferInsert;

export const NO_DETAILS: DiagnosisDetails = {
  insulation: {
    overall: null,
    walls: null,
    roof: null,
    floor: null,
    windows: null,
  },
  heating: { energy: null, system: null },
  hotWaterEnergy: null,
  ventilation: null,
  airConditioning: null,
  summerComfort: null,
  primaryEnergyPerSquareMeter: null,
  annualCost: null,
};

export const dpe = (
  id: string,
  fields: Partial<DiagnosisInsert>,
): DiagnosisInsert => ({
  id,
  communeCode: '31555',
  issuedOn: '2024-01-01',
  energyLabel: 'D',
  climateLabel: 'D',
  buildingType: 'appartement',
  constructionYear: null,
  livingArea: 50,
  addressId: null,
  rnbId: null,
  isNew: false,
  buildingDiagnosisId: null,
  ...fields,
});

export interface Seed {
  addresses: { id: string; rnbId?: string; usage?: string }[];
  diagnoses: DiagnosisInsert[];
}

type ApartmentLabels = DwellingCollective['apartmentLabels'];

type Counts = Partial<ApartmentLabels['energy']>;

const labels = (counts: Counts): ApartmentLabels['energy'] => ({
  A: 0,
  B: 0,
  C: 0,
  D: 0,
  E: 0,
  F: 0,
  G: 0,
  ...counts,
});

export const apartmentLabels = (
  total: number,
  energy: Counts,
  climate: Counts,
): ApartmentLabels => ({
  total,
  energy: labels(energy),
  climate: labels(climate),
});

async function insert(db: NodePgDatabase, seed: Seed): Promise<void> {
  await db.insert(address).values(
    seed.addresses.map(({ id }) => ({
      id,
      communeCode: '31555',
      street: "Rue d'Alsace-Lorraine",
      city: 'Toulouse',
      parcelIds: [],
      geom: POINT,
    })),
  );
  const built = seed.addresses.flatMap(({ id, rnbId, usage }) =>
    rnbId === undefined ? [] : [{ id, rnbId, usage }],
  );
  await db
    .insert(building)
    .values(
      built.map(({ rnbId }) => ({ rnbId, status: 'constructed', geom: POINT })),
    );
  await db
    .insert(buildingAddress)
    .values(built.map(({ id, rnbId }) => ({ rnbId, addressId: id })));
  await db.insert(buildingCharacteristics).values(
    built.map(({ rnbId, usage }) => ({
      rnbId,
      groupId: `bdnb-bg-${rnbId}`,
      groupBuildingCount: 1,
      usage: usage ?? null,
    })),
  );
  await db.insert(energyDiagnosis).values(seed.diagnoses);
}

export interface CollectiveApp {
  dwellingOf: (addressId: string) => Promise<Dwelling>;
  close: () => Promise<void>;
}

export async function startCollectiveApp(seed: Seed): Promise<CollectiveApp> {
  const database: TestDatabase = await createTestDatabase();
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
