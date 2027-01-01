import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { CommuneSchema, NeighbourhoodSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { irisZone, livingStandard } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number): string => {
  const [east, north] = [west + 0.01, 43.62];
  return `SRID=4326;MULTIPOLYGON(((${west} 43.61, ${east} 43.61, ${east} ${north}, ${west} ${north}, ${west} 43.61)))`;
};

const zones = [
  { code: '310440101', name: 'Complete', kind: 'H', west: 1.49 },
  { code: '310440102', name: 'Median only', kind: 'H', west: 1.5 },
  { code: '310440103', name: 'Quartiles', kind: 'H', west: 1.51 },
  { code: '310440104', name: 'Unpublished', kind: 'H', west: 1.52 },
  { code: '310440105', name: 'No row', kind: 'H', west: 1.53 },
  { code: '310440106', name: 'Activity', kind: 'A', west: 1.54 },
  { code: '314110000', name: 'Pechbusque', kind: 'Z', west: 1.55 },
].map(({ code, name, kind, west }) => ({
  code,
  name,
  kind,
  communeCode: code.startsWith('31411') ? '31411' : '31044',
  geom: square(west),
}));

const standards = [
  {
    areaCode: '31044',
    firstQuartile: 20260,
    median: 28580,
    thirdQuartile: 38470,
  },
  {
    areaCode: '310440101',
    firstQuartile: 19500,
    median: 25980,
    thirdQuartile: 33070,
  },
  {
    areaCode: '310440102',
    firstQuartile: null,
    median: 25980,
    thirdQuartile: null,
  },
  {
    areaCode: '310440103',
    firstQuartile: 19500,
    median: null,
    thirdQuartile: 33070,
  },
  {
    areaCode: '310440104',
    firstQuartile: null,
    median: null,
    thirdQuartile: null,
  },
  {
    areaCode: '310440106',
    firstQuartile: 16470,
    median: 24170,
    thirdQuartile: 32350,
  },
  {
    areaCode: '31411',
    firstQuartile: null,
    median: 36660,
    thirdQuartile: null,
  },
  {
    areaCode: '314110000',
    firstQuartile: null,
    median: 36660,
    thirdQuartile: null,
  },
].map((row) => ({ ...row }));

describe('living standard of a neighbourhood and a commune (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(irisZone).values(zones);
    await db.insert(livingStandard).values(standards);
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

  const neighbourhood = async (code: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/neighbourhoods/${code}`,
    });
    expect(response.statusCode).toBe(200);
    return NeighbourhoodSchema.parse(response.json());
  };

  const commune = async (code: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/communes/${code}`,
    });
    expect(response.statusCode).toBe(200);
    return CommuneSchema.parse(response.json());
  };

  it('gives a complete neighbourhood its median, its middle half and its commune median', async () => {
    const sheet = await neighbourhood('310440101');
    expect(sheet.livingStandard).toEqual({
      median: 25980,
      middleHalf: { from: 19500, to: 33070 },
      communeMedian: 28580,
      franceMedian: 23080,
    });
  });

  it('gives a median-only neighbourhood no middle half', async () => {
    const sheet = await neighbourhood('310440102');
    expect(sheet.livingStandard.median).toBe(25980);
    expect(sheet.livingStandard.middleHalf).toBeNull();
  });

  it('gives quartiles without a median neither median nor middle half', async () => {
    const sheet = await neighbourhood('310440103');
    expect(sheet.livingStandard.median).toBeNull();
    expect(sheet.livingStandard.middleHalf).toBeNull();
  });

  it('gives an unpublished neighbourhood no figure but its commune median and the France median', async () => {
    const sheet = await neighbourhood('310440104');
    expect(sheet.livingStandard).toEqual({
      median: null,
      middleHalf: null,
      communeMedian: 28580,
      franceMedian: 23080,
    });
  });

  it('gives a neighbourhood without a row no figure', async () => {
    const sheet = await neighbourhood('310440105');
    expect(sheet.livingStandard).toEqual({
      median: null,
      middleHalf: null,
      communeMedian: 28580,
      franceMedian: 23080,
    });
  });

  it('gives an activity neighbourhood the living standard when Insee publishes one', async () => {
    const sheet = await neighbourhood('310440106');
    expect(sheet.livingStandard).toEqual({
      median: 24170,
      middleHalf: { from: 16470, to: 32350 },
      communeMedian: 28580,
      franceMedian: 23080,
    });
  });

  it('gives a whole-commune neighbourhood its median and no commune median', async () => {
    const sheet = await neighbourhood('314110000');
    expect(sheet.livingStandard).toEqual({
      median: 36660,
      middleHalf: null,
      communeMedian: null,
      franceMedian: 23080,
    });
  });

  it('reads a commune figure at the commune, never from its neighbourhoods', async () => {
    const sheet = await commune('31044');
    expect(sheet.livingStandard).toEqual({
      median: 28580,
      middleHalf: { from: 20260, to: 38470 },
      franceMedian: 23080,
    });
    expect('communeMedian' in sheet.livingStandard).toBe(false);
  });

  it('gives an unsplit commune its median without quartiles', async () => {
    const sheet = await commune('31411');
    expect(sheet.livingStandard).toEqual({
      median: 36660,
      middleHalf: null,
      franceMedian: 23080,
    });
  });
});
