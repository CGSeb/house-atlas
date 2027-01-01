import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { CommuneSchema, NeighbourhoodSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  energyDiagnosis,
  irisZone,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number, south = 43.61): string => {
  const [east, north] = [west + 0.01, south + 0.01];
  return `SRID=4326;MULTIPOLYGON(((${west} ${south}, ${east} ${south}, ${east} ${north}, ${west} ${north}, ${west} ${south})))`;
};
const point = (lon: number, lat = 43.615) => `SRID=4326;POINT(${lon} ${lat})`;

const zone = (code: string, name: string, west: number, kind = 'H') => ({
  code,
  communeCode: code.slice(0, 5),
  name,
  kind,
  geom: square(west),
});

const place = (id: string, city: string, lon: number) => ({
  id,
  communeCode: id.slice(0, 5),
  street: 'Rue Floréal',
  city,
  parcelIds: [],
  geom: point(lon),
});

const diagnosis = (
  id: string,
  energyLabel: string | null,
  constructionYear: number | null,
  link: { addressId?: string; rnbId?: string },
) => ({ id, communeCode: '31044', energyLabel, constructionYear, ...link });

async function fillTerritory(url: string): Promise<void> {
  const db = drizzle(url);
  await db
    .insert(irisZone)
    .values([
      zone('310440101', 'Zone', 1.49),
      zone('310440102', 'École', 1.5),
      zone('314110000', 'Pechbusque', 1.6, 'Z'),
      zone('310030001', 'Zone', 1.7),
      zone('310030003', 'École', 1.71, 'A'),
      zone('310030002', 'École', 1.72, 'D'),
    ]);
  await db
    .insert(address)
    .values([
      place('31044_0329_00014', 'Balma', 1.495),
      place('31044_0329_00016', 'Balma', 1.505),
      place('31044_0329_00018', 'Toulouse', 1.505),
      place('31411_0001_00001', 'Pechbusque', 1.605),
    ]);
  await db.insert(building).values(
    [
      ['ZONE00000001', 1.493],
      ['ZONE00000002', 1.497],
      ['ECOLE0000001', 1.505],
      ['PECH00000001', 1.605],
      ['FAR000000001', 1.4],
      ['EDGE00000001', 1.72],
    ].map(([rnbId, lon]) => ({
      rnbId: String(rnbId),
      status: 'constructed',
      geom: point(Number(lon)),
    })),
  );
  await db.insert(energyDiagnosis).values([
    diagnosis('2131E0000001D', 'D', 1990, { rnbId: 'ZONE00000001' }),
    diagnosis('2131E0000002D', 'D', 2005, { rnbId: 'ZONE00000001' }),
    diagnosis('2131E0000003X', null, 1950, { rnbId: 'ZONE00000001' }),
    diagnosis('2131E0000004C', 'C', null, { rnbId: 'ZONE00000002' }),
    diagnosis('2131E0000005A', 'A', 2020, { addressId: '31044_0329_00014' }),
    diagnosis('2131E0000006E', 'E', 1930, {
      addressId: '31044_0329_00014',
      rnbId: 'ECOLE0000001',
    }),
    diagnosis('2131E0000007G', 'G', 1960, { addressId: '31044_0329_00016' }),
    diagnosis('2131E0000008B', 'B', 2015, { rnbId: 'FAR000000001' }),
    diagnosis('2131E0000009F', 'F', 1970, { rnbId: 'PECH00000001' }),
  ]);
  await db.$client.end();
}

describe('GET /communes/:code (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    await fillTerritory(database.url);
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

  const get = (url: string) => app.inject({ method: 'GET', url });

  const communeOf = async (code: string) => {
    const response = await get(`/communes/${code}`);
    expect(response.statusCode).toBe(200);
    return CommuneSchema.parse(response.json());
  };

  const neighbourhoodOf = async (code: string) =>
    NeighbourhoodSchema.parse((await get(`/neighbourhoods/${code}`)).json());

  const countsOf = (counts: { count: number }[]): number[] =>
    counts.map(({ count }) => count);

  it('gives a commune cut into two neighbourhoods, in French alphabetical order', async () => {
    const balma = await communeOf('31044');

    expect(balma).toMatchObject({ code: '31044', name: 'Balma', buildings: 3 });
    expect(balma.neighbourhoods).toEqual([
      { code: '310440102', name: 'École', kind: 'housing' },
      { code: '310440101', name: 'Zone', kind: 'housing' },
    ]);
    expect(countsOf(balma.energyLabels.counts)).toEqual([1, 0, 1, 2, 1, 0, 1]);
    expect(balma.energyLabels.diagnoses).toBe(6);
  });

  it('adds up the buildings and diagnoses of its neighbourhoods', async () => {
    const balma = await communeOf('31044');
    const neighbourhoods = await Promise.all(
      balma.neighbourhoods.map(({ code }) => neighbourhoodOf(code)),
    );
    const sum = (values: number[][]): number[] =>
      values.reduce((total, counts) =>
        total.map((value, index) => value + (counts[index] ?? 0)),
      );

    expect(balma.buildings).toBe(
      neighbourhoods.reduce((total, { buildings }) => total + buildings, 0),
    );
    expect(countsOf(balma.energyLabels.counts)).toEqual(
      sum(
        neighbourhoods.map(({ energyLabels }) => countsOf(energyLabels.counts)),
      ),
    );
  });

  it('gives a commune that is not cut, its only neighbourhood covering it whole', async () => {
    const pechbusque = await communeOf('31411');

    expect(pechbusque).toMatchObject({ name: 'Pechbusque', buildings: 1 });
    expect(pechbusque.neighbourhoods).toEqual([
      { code: '314110000', name: 'Pechbusque', kind: 'wholeCommune' },
    ]);
    expect(countsOf(pechbusque.energyLabels.counts)).toEqual([
      0, 0, 0, 0, 0, 1, 0,
    ]);
  });

  it('orders neighbourhoods of the same name by code, and names a commune without address by its code', async () => {
    const commune = await communeOf('31003');

    expect(commune.name).toBe('Commune 31003');
    expect(commune.neighbourhoods.map(({ code }) => code)).toEqual([
      '310030002',
      '310030003',
      '310030001',
    ]);
  });

  it('counts once a building that stands on the border of two neighbourhoods', async () => {
    const commune = await communeOf('31003');
    const [first, second] = await Promise.all([
      neighbourhoodOf('310030002'),
      neighbourhoodOf('310030003'),
    ]);

    expect([first.buildings, second.buildings]).toEqual([1, 1]);
    expect(commune.buildings).toBe(1);
  });

  it('reflects new rows on the first read after they are inserted, without any warm-up', async () => {
    const before = await communeOf('31044');
    expect(before.energyLabels.diagnoses).toBe(6);
    const db = drizzle(database.url);
    await db
      .insert(energyDiagnosis)
      .values([
        diagnosis('2131E0000010A', 'A', 2024, { rnbId: 'ZONE00000001' }),
      ]);
    await db.$client.end();
    const after = await communeOf('31044');
    expect(after.energyLabels.diagnoses).toBe(7);
    expect(countsOf(after.energyLabels.counts)[0]).toBe(2);
  });

  it('gives no construction periods at the root of the response', async () => {
    const response = await get('/communes/31044');
    expect(response.statusCode).toBe(200);
    expect(response.json()).not.toHaveProperty('constructionPeriods');
  });

  it.each(['', '/prices', '/rents'])(
    'answers 404 on /communes/:code%s for a well-formed code without neighbourhood',
    async (route) => {
      expect((await get(`/communes/31999${route}`)).statusCode).toBe(404);
      expect((await get(`/communes/2A004${route}`)).statusCode).toBe(404);
    },
  );

  it.each(
    ['', '/prices', '/rents'].flatMap((route) =>
      ['2a044', '3104', '310441', '310440101', 'ABCDE', '2C044'].map(
        (code) => [route, code] as const,
      ),
    ),
  )(
    'refuses on /communes/:code%s the code %s, unknown as it is',
    async (route, code) => {
      expect((await get(`/communes/${code}${route}`)).statusCode).toBe(400);
    },
  );
});
