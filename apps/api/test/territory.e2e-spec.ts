import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { TerritorySchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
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

const diagnosis = (
  id: string,
  link: { addressId?: string; rnbId?: string },
) => ({ id, communeCode: '31044', energyLabel: 'D', ...link });

async function fillTerritory(url: string): Promise<void> {
  const db = drizzle(url);
  await db.insert(irisZone).values(zones);
  await db.insert(building).values([
    {
      rnbId: 'BUILDING0001',
      status: 'constructed',
      geom: point(1.445, 43.605),
    },
    {
      rnbId: 'BUILDING0002',
      status: 'constructed',
      geom: point(1.455, 43.605),
    },
  ]);
  await db.insert(address).values({
    id: '31044_0001_00001',
    communeCode: '31044',
    street: 'Rue Floréal',
    city: 'Balma',
    parcelIds: [],
    geom: point(1.445, 43.605),
  });
  await db.insert(energyDiagnosis).values([
    diagnosis('2131E0000000A', { addressId: '31044_0001_00001' }),
    diagnosis('2131E0000000B', { rnbId: 'BUILDING0001' }),
    diagnosis('2131E0000000C', {
      addressId: '31044_0001_00001',
      rnbId: 'BUILDING0002',
    }),
    diagnosis('2131E0000000D', {}),
  ]);
  await db.$client.end();
}

describe('GET /territory (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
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

  const get = async () => {
    const response = await app.inject({ method: 'GET', url: '/territory' });
    expect(response.statusCode).toBe(200);
    return TerritorySchema.parse(response.json());
  };

  it('counts nothing and draws no outline on an empty territory', async () => {
    expect(await get()).toEqual({
      neighbourhoods: 0,
      buildings: 0,
      diagnoses: 0,
      outline: null,
    });
  });

  describe('once the territory is loaded', () => {
    beforeAll(() => fillTerritory(database.url));

    it('counts an undivided commune as one neighbourhood, and every building', async () => {
      const territory = await get();

      expect(territory.neighbourhoods).toBe(3);
      expect(territory.buildings).toBe(2);
    });

    it('counts only the diagnoses attached to an address or a building', async () => {
      expect((await get()).diagnoses).toBe(3);
    });

    it('outlines each neighbourhood inside one view box', async () => {
      const { outline } = await get();

      expect(outline?.zones.map(({ code, name }) => ({ code, name }))).toEqual(
        zones.map(({ code, name }) => ({ code, name })),
      );
      for (const zone of outline?.zones ?? []) {
        expect(zone.path).toMatch(/^M -?\d+ -?\d+ /);
      }
      const [x, y, width, height] = (outline?.viewBox ?? '')
        .split(' ')
        .map(Number);
      expect(x).toBeCloseTo(160_300, -1);
      expect(y).toBeCloseTo(-5_405_286, -1);
      expect(width).toBeCloseTo(3_340, -1);
      expect(height).toBeCloseTo(1_537, -1);
    });
  });
});
