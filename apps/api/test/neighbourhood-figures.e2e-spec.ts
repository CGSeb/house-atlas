import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { NeighbourhoodSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  energyDiagnosis,
  irisZone,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number): string => {
  const [east, north] = [west + 0.01, 43.62];
  return `SRID=4326;MULTIPOLYGON(((${west} 43.61, ${east} 43.61, ${east} ${north}, ${west} ${north}, ${west} 43.61)))`;
};
const point = (lon: number) => `SRID=4326;POINT(${lon} 43.615)`;

const zones = [
  { code: '310440103', name: 'Centre Ancien', west: 1.49 },
  { code: '310440102', name: 'La Plaine', west: 1.5 },
  { code: '310440104', name: 'Le Château', west: 1.51 },
].map(({ code, name, west }) => ({
  code,
  name,
  communeCode: '31044',
  kind: 'H',
  geom: square(west),
}));

const place = (id: string, city: string) => ({
  id,
  communeCode: '31044',
  street: 'Rue Floréal',
  city,
  parcelIds: [],
  geom: point(1.495),
});

const diagnosis = (
  id: string,
  energyLabel: string | null,
  constructionYear: number | null,
  link: { addressId?: string; rnbId?: string },
) => ({ id, communeCode: '31044', energyLabel, constructionYear, ...link });

async function fillTerritory(url: string): Promise<void> {
  const db = drizzle(url);
  await db.insert(irisZone).values(zones);
  await db
    .insert(address)
    .values([
      place('31044_0329_00014', 'Balma'),
      place('31044_0329_00016', 'Balma'),
      place('31044_0329_00018', 'Toulouse'),
    ]);
  await db.insert(building).values(
    [
      ['CENTRE000001', 1.493],
      ['CENTRE000002', 1.497],
      ['PLAINE000001', 1.505],
    ].map(([rnbId, lon]) => ({
      rnbId: String(rnbId),
      status: 'constructed',
      geom: point(Number(lon)),
    })),
  );
  await db.insert(energyDiagnosis).values([
    diagnosis('2131E0000001D', 'D', 1990, { rnbId: 'CENTRE000001' }),
    diagnosis('2131E0000002D', 'D', 2005, { rnbId: 'CENTRE000001' }),
    diagnosis('2131E0000003X', null, 1950, { rnbId: 'CENTRE000001' }),
    diagnosis('2131E0000004C', 'C', null, { rnbId: 'CENTRE000002' }),
    diagnosis('2131E0000005A', 'A', 2020, { addressId: '31044_0329_00014' }),
    diagnosis('2131E0000006E', 'E', 1930, {
      addressId: '31044_0329_00016',
      rnbId: 'PLAINE000001',
    }),
  ]);
  await db.$client.end();
}

describe('GET /neighbourhoods/:code figures (e2e, real PostGIS)', () => {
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

  const neighbourhoodOf = async (code: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/neighbourhoods/${code}`,
    });
    expect(response.statusCode).toBe(200);
    return NeighbourhoodSchema.parse(response.json());
  };

  const countsOf = (counts: { count: number }[]): number[] =>
    counts.map(({ count }) => count);

  it('counts its buildings and the diagnoses of its buildings, else of its addresses, by label and period', async () => {
    const centre = await neighbourhoodOf('310440103');

    expect(centre).toMatchObject({
      name: 'Centre Ancien',
      communeName: 'Balma',
      buildings: 2,
    });
    expect(centre.energyLabels.diagnoses).toBe(4);
    expect(countsOf(centre.energyLabels.counts)).toEqual([1, 0, 1, 2, 0, 0, 0]);
    expect(centre.constructionPeriods.diagnoses).toBe(4);
    expect(countsOf(centre.constructionPeriods.counts)).toEqual([
      0, 1, 1, 1, 1,
    ]);
  });

  it('counts a diagnosis where its building stands, not at its address', async () => {
    const plaine = await neighbourhoodOf('310440102');

    expect(plaine.buildings).toBe(1);
    expect(countsOf(plaine.energyLabels.counts)).toEqual([0, 0, 0, 0, 1, 0, 0]);
    expect(countsOf(plaine.constructionPeriods.counts)).toEqual([
      1, 0, 0, 0, 0,
    ]);
  });

  it('rests on no diagnosis in a neighbourhood without any', async () => {
    const chateau = await neighbourhoodOf('310440104');

    expect(chateau.buildings).toBe(0);
    expect(chateau.energyLabels.diagnoses).toBe(0);
    expect(chateau.constructionPeriods.diagnoses).toBe(0);
  });
});
