import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { CommuneSchema, NeighbourhoodSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { housingCensus, irisZone } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number): string => {
  const [east, north] = [west + 0.01, 43.61];
  return `SRID=4326;MULTIPOLYGON(((${west} 43.6, ${east} 43.6, ${east} ${north}, ${west} ${north}, ${west} 43.6)))`;
};

const labels = ['1', '2', '3', '4', '5', 'Z', 'unknown'];
function censusRow(
  irisCode: string,
  qualityLabel: string,
  mainResidences = '30',
) {
  return {
    irisCode,
    qualityLabel,
    dwellings: '1.5',
    mainResidences,
    secondaryResidences: '3.5',
    vacantDwellings: '4.5',
    houses: '5.5',
    apartments: '6.5',
    otherDwellings: '7.5',
    owners: '8.5',
    unfurnishedPrivateTenants: '9.5',
    socialTenants: '10.5',
    furnishedTenants: '11.5',
    freeOccupants: '12.5',
    rooms1: '13.5',
    rooms2: '14.5',
    rooms3: '15.5',
    rooms4: '16.5',
    rooms5OrMore: '17.5',
    builtBefore1919: '18.5',
    built1919To1945: '19.5',
    built1946To1970: '20.5',
    built1971To1990: '21.5',
    built1991To2005: '22.5',
    built2006To2020: '23.5',
  };
}
const rows = [
  ...labels.map((label, i) => censusRow('31044010' + i, label)),
  censusRow('314110000', 'Z', '29.9'),
  censusRow('315550001', '2', '9.1'),
  censusRow('315550002', '3', '9.2'),
  censusRow('315550003', 'Z', '11.7'),
  censusRow('315560001', '1'),
  censusRow('315570000', 'Z'),
];
const zones = [...rows.map((row) => row.irisCode), '315560002'].map(
  (code, index) => ({
    code,
    kind: code.endsWith('0000') ? 'Z' : 'A',
    name: code,
    communeCode: code.slice(0, 5),
    geom: square(1.44 + index * 0.01),
  }),
);
describe('Housing census (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(irisZone).values(zones);
    await db.insert(housingCensus).values(rows);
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

  async function housing(code: string) {
    const commune = code.length === 5;
    const response = await app.inject({
      method: 'GET',
      url: '/' + (commune ? 'communes' : 'neighbourhoods') + '/' + code,
    });
    expect(response.statusCode).toBe(200);
    return (commune ? CommuneSchema : NeighbourhoodSchema).parse(
      response.json(),
    ).housing;
  }
  it.each(labels)(
    'uses label %s even for activity zones at exactly 30',
    async (label) => {
      expect(await housing('31044010' + labels.indexOf(label))).toEqual({
        status: 'available',
        reliable: ['1', '4', '5'].includes(label),
        dwellings: 2,
        mainResidences: 30,
        uses: { main: 30, secondary: 4, vacant: 5 },
        types: { houses: 6, apartments: 7, others: 8 },
        occupancies: {
          owners: 9,
          unfurnishedPrivateTenants: 10,
          socialTenants: 11,
          furnishedTenants: 12,
          freeOccupants: 13,
        },
        rooms: { one: 14, two: 15, three: 16, four: 17, fiveOrMore: 18 },
        constructionPeriods: [
          { from: null, to: 1918, count: 19 },
          { from: 1919, to: 1945, count: 20 },
          { from: 1946, to: 1970, count: 21 },
          { from: 1971, to: 1990, count: 22 },
          { from: 1991, to: 2005, count: 23 },
          { from: 2006, to: 2020, count: 24 },
        ],
      });
    },
  );
  it.each(['315560002', '31556'])(
    'requires complete coverage in %s',
    async (code) => {
      expect(await housing(code)).toEqual({ status: 'missing' });
    },
  );
  it.each(['314110000', '31411', '315550001', '315550002', '315550003'])(
    'suppresses small areas before rounding in %s',
    async (code) => {
      expect(await housing(code)).toEqual({ status: 'insufficient' });
    },
  );
  it('sums exact decimals before the threshold and independent half-up rounding', async () => {
    expect(await housing('31555')).toMatchObject({
      status: 'available',
      reliable: true,
      mainResidences: 30,
      dwellings: 5,
      uses: { main: 30, secondary: 11, vacant: 14 },
    });
  });
  it('allows exactly 30 in an undivided commune regardless of its label', async () => {
    expect(await housing('31557')).toEqual({
      ...(await housing('315570000')),
      status: 'available',
      reliable: true,
    });
  });
});
