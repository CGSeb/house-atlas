import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { type Territory, TerritorySchema } from '@house-atlas/shared';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import {
  address,
  building,
  energyDiagnosis,
  irisZone,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number, south: number, side = 0.01): string => {
  const [east, north] = [west + side, south + side];
  return `SRID=4326;MULTIPOLYGON(((${west} ${south}, ${east} ${south}, ${east} ${north}, ${west} ${north}, ${west} ${south})))`;
};
const point = (lon: number, lat: number) => `SRID=4326;POINT(${lon} ${lat})`;

const zones = [
  { code: '310440101', communeCode: '31044', name: 'Centre', kind: 'H' },
  { code: '310440102', communeCode: '31044', name: 'La Plaine', kind: 'H' },
  { code: '314110000', communeCode: '31411', name: 'Pechbusque', kind: 'Z' },
].map((zone, index) => ({ ...zone, geom: square(1.44 + index * 0.01, 43.6) }));

const buildings = [
  { rnbId: 'BUILDING0001', status: 'constructed', geom: point(1.445, 43.605) },
  { rnbId: 'BUILDING0002', status: 'constructed', geom: point(1.455, 43.605) },
];

const diagnoses = [
  {
    id: '2131E0000000A',
    communeCode: '31044',
    energyLabel: 'D',
    addressId: '31044_0001_00001',
  },
  {
    id: '2131E0000000B',
    communeCode: '31044',
    energyLabel: 'D',
    rnbId: 'BUILDING0001',
  },
  {
    id: '2131E0000000C',
    communeCode: '31044',
    energyLabel: 'D',
    addressId: '31044_0001_00001',
    rnbId: 'BUILDING0002',
  },
  { id: '2131E0000000D', communeCode: '31044', energyLabel: 'D' },
];

interface Counts {
  neighbourhoods: number;
  buildings: number;
  diagnoses: number;
}

const countsOf = ({
  neighbourhoods,
  buildings,
  diagnoses,
}: Territory): Counts => ({
  neighbourhoods,
  buildings,
  diagnoses,
});

describe('GET /territory cache (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let apps: NestNodeApplication[];
  let client: pg.Client;

  beforeAll(async () => {
    database = await createTestDatabase();
    process.env['DATABASE_URL'] = database.url;
    const { AppModule } = await import('../src/app.module.js');
    apps = [];
    for (let index = 0; index < 2; index += 1) {
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      const app = moduleRef.createNestApplication<NestNodeApplication>(
        new NodeAdapter(),
      );
      await app.init();
      apps.push(app);
    }
    client = new pg.Client({ connectionString: database.url });
    await client.connect();
  });

  afterAll(async () => {
    for (const app of apps) await app.close();
    await client.end();
    await database.drop();
  });

  const get = async (instance: number): Promise<Territory> => {
    const response = await apps[instance]?.inject({
      method: 'GET',
      url: '/territory',
    });
    assert(response);
    expect(response.statusCode).toBe(200);
    return TerritorySchema.parse(response.json());
  };

  const bothCounts = async (): Promise<Counts[]> => {
    const counts: Counts[] = [];
    for (const instance of [0, 1]) {
      counts.push(countsOf(await get(instance)));
    }
    return counts;
  };

  const expectCounts = async (expected: Counts): Promise<void> => {
    for (const counts of await bothCounts()) {
      expect(counts).toEqual(expected);
    }
  };

  it('counts nothing and draws no outline on an empty territory, then repeats itself', async () => {
    await expectCounts({ neighbourhoods: 0, buildings: 0, diagnoses: 0 });
    for (const territory of [await get(0), await get(1)]) {
      expect(territory.outline).toBeNull();
    }
    expect(await get(0)).toEqual(await get(1));
  });

  describe('once the territory is loaded', () => {
    const loaded: Counts = { neighbourhoods: 3, buildings: 2, diagnoses: 3 };

    beforeAll(async () => {
      const db = drizzle(database.url);
      await db.insert(irisZone).values(zones);
      await db.insert(building).values(buildings);
      await db.insert(address).values({
        id: '31044_0001_00001',
        communeCode: '31044',
        street: 'Rue Floréal',
        city: 'Balma',
        parcelIds: [],
        geom: point(1.445, 43.605),
      });
      await db.insert(energyDiagnosis).values(diagnoses);
      await db.$client.end();
    });

    it('picks up the loaded data on the next read, from either instance', async () => {
      await expectCounts(loaded);
      const [first, second] = [await get(0), await get(1)];
      expect(first.outline?.zones.map(({ code }) => code)).toEqual(
        zones.map(({ code }) => code),
      );
      expect(second).toEqual(first);
    });

    it('serves the same values on every read while the data does not change', async () => {
      const first = await get(0);
      for (let read = 0; read < 20; read += 1) {
        expect(await get(read % 2)).toEqual(first);
      }
    });

    it('picks up an insert, an update and a delete', async () => {
      const db = drizzle(database.url);
      await db.insert(irisZone).values({
        code: '310440103',
        communeCode: '31044',
        name: 'Les Jasmins',
        kind: 'H',
        geom: square(1.47, 43.6),
      });
      await expectCounts({ ...loaded, neighbourhoods: 4 });
      await db
        .update(energyDiagnosis)
        .set({ addressId: '31044_0001_00001' })
        .where(eq(energyDiagnosis.id, '2131E0000000D'));
      await expectCounts({ ...loaded, neighbourhoods: 4, diagnoses: 4 });
      await db.delete(building).where(eq(building.rnbId, 'BUILDING0002'));
      await expectCounts({
        ...loaded,
        neighbourhoods: 4,
        buildings: 1,
        diagnoses: 4,
      });
      await db.$client.end();
    });

    it('picks up a bare truncation', async () => {
      await client.query('TRUNCATE iris_zone, building, energy_diagnosis');
      await expectCounts({ neighbourhoods: 0, buildings: 0, diagnoses: 0 });
      expect((await get(0)).outline).toBeNull();
    });

    it('replaces the cached values when a reload is committed in one transaction', async () => {
      await client.query('BEGIN');
      await client.query('TRUNCATE iris_zone, building, energy_diagnosis');
      await client.query(
        'INSERT INTO iris_zone (code, commune_code, name, kind, geom) VALUES ($1, $2, $3, $4, $5)',
        ['315550001', '31555', 'Toulouse', 'H', square(1.44, 43.6)],
      );
      await client.query('COMMIT');
      await expectCounts({ neighbourhoods: 1, buildings: 0, diagnoses: 0 });
      const territory = await get(0);
      expect(territory.outline?.zones.map(({ name }) => name)).toEqual([
        'Toulouse',
      ]);
    });

    it('publishes nothing when the reload is rolled back', async () => {
      const before = await get(0);
      await client.query('BEGIN');
      await client.query('TRUNCATE iris_zone, building, energy_diagnosis');
      await client.query(
        'INSERT INTO iris_zone (code, commune_code, name, kind, geom) VALUES ($1, $2, $3, $4, $5)',
        ['315550002', '31555', 'Annulée', 'H', square(1.44, 43.6)],
      );
      await client.query('ROLLBACK');
      expect(await get(0)).toEqual(before);
      expect(await get(1)).toEqual(before);
    });

    it('keeps the previous state during an open replacement, then the new one', async () => {
      const before = countsOf(await get(0));
      await client.query('BEGIN');
      await client.query('TRUNCATE iris_zone, building, energy_diagnosis');
      await client.query(
        'INSERT INTO iris_zone (code, commune_code, name, kind, geom) VALUES ($1, $2, $3, $4, $5)',
        ['315550003', '31555', 'En cours', 'H', square(1.44, 43.6)],
      );
      await expectCounts(before);
      await client.query('COMMIT');
      await expectCounts({ neighbourhoods: 1, buildings: 0, diagnoses: 0 });
      expect((await get(1)).outline?.zones.map(({ name }) => name)).toEqual([
        'En cours',
      ]);
    });
  });
});
