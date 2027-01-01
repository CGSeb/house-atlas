import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import {
  CommunePricesSchema,
  NeighbourhoodPricesSchema,
} from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { irisZone, parcel, propertySale } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const ZONE = '310440101';
const ECOLE = '310440102';
const square = (west: number, south: number, side = 0.1): string => {
  const [east, north] = [west + side, south + side];
  return `SRID=4326;MULTIPOLYGON(((${west} ${south}, ${east} ${south}, ${east} ${north}, ${west} ${north}, ${west} ${south})))`;
};
const IN_ZONE = 'SRID=4326;POINT(1.05 43.05)';
const IN_ECOLE = 'SRID=4326;POINT(1.15 43.05)';
const OUTSIDE = 'SRID=4326;POINT(2.05 44.05)';
const PARCEL = '31044000AB0001';

type Sale = typeof propertySale.$inferInsert;
let mutations = 0;

function sale(soldOn: string, price: number, line: Partial<Sale>): Sale {
  mutations += 1;
  return {
    mutationId: `2021-M${mutations}`,
    line: 1,
    soldOn,
    nature: 'Vente',
    price,
    communeCode: '31044',
    geom: IN_ZONE,
    ...line,
  };
}

const house = { propertyType: 'Maison', builtArea: 100 };
const apartment = { propertyType: 'Appartement', builtArea: 50 };

const houses = (
  [
    [2021, 6, 3000],
    [2022, 6, 3200],
    [2023, 7, 3400],
    [2024, 3, 3600],
    [2025, 8, 3612],
  ] as const
).flatMap(([year, sales, perSqm]) =>
  Array.from({ length: sales }, (_, index) =>
    sale(`${year}-06-15`, perSqm * 100, {
      ...house,
      geom: index % 2 === 0 ? IN_ZONE : IN_ECOLE,
    }),
  ),
);

const apartments = [
  ...[2021, 2022, 2023, 2024, 2025].map((year, index) =>
    sale(`${year}-03-01`, 140_000 + index * 10_000, apartment),
  ),
  ...[1, 2, 3].map((month) =>
    sale(`2025-0${month}-01`, 200_000, { ...apartment, geom: IN_ECOLE }),
  ),
  sale('2025-04-01', 200_000, { ...apartment, geom: null, parcelId: PARCEL }),
  sale('2025-05-01', 200_000, { ...apartment, geom: null }),
  sale('2025-05-01', 200_000, { ...apartment, geom: OUTSIDE }),
  sale('2025-06-01', 150_000, {
    ...apartment,
    geom: OUTSIDE,
    parcelId: PARCEL,
  }),
  sale('2025-06-01', 150_000, {
    ...apartment,
    geom: null,
    parcelId: '31044000ZZ9999',
  }),
];

describe('GET /communes/:code/prices (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(irisZone).values([
      {
        code: ZONE,
        communeCode: '31044',
        name: 'Zone',
        kind: 'H',
        geom: square(1, 43),
      },
      {
        code: ECOLE,
        communeCode: '31044',
        name: 'École',
        kind: 'H',
        geom: square(1.1, 43),
      },
      {
        code: '314110000',
        communeCode: '31411',
        name: 'Pechbusque',
        kind: 'Z',
        geom: square(3, 45),
      },
    ]);
    await db.insert(parcel).values({
      id: PARCEL,
      communeCode: '31044',
      geom: square(1.11, 43.01, 0.01),
    });
    await db.insert(propertySale).values([...houses, ...apartments]);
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

  const pricesOf = async (code: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/communes/${code}/prices`,
    });
    expect(response.statusCode).toBe(200);
    return CommunePricesSchema.parse(response.json());
  };

  it('gives the median price of the houses of all its neighbourhoods, hiding the year that would give a hidden one away', async () => {
    const prices = await pricesOf('31044');

    expect(prices.code).toBe('31044');
    expect(prices.period).toEqual({ from: 2021, to: 2025 });
    expect(prices.propertyTypes[0]).toEqual({
      propertyType: 'house',
      price: { medianPricePerSqm: 3400, sales: 30 },
      years: [
        { year: 2021, price: null },
        { year: 2022, price: { medianPricePerSqm: 3200, sales: 6 } },
        { year: 2023, price: { medianPricePerSqm: 3400, sales: 7 } },
        { year: 2024, price: null },
        { year: 2025, price: { medianPricePerSqm: 3610, sales: 8 } },
      ],
    });
  });

  it('counts the apartments located by position or parcel, not those without either', async () => {
    const prices = await pricesOf('31044');

    expect(prices.propertyTypes[1]).toMatchObject({
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3600, sales: 9 },
    });
  });

  it('never falls back to the parcel of a sale that has a point, nor counts a parcel that does not exist', async () => {
    const prices = await pricesOf('31044');

    expect(prices.propertyTypes[1]).toMatchObject({
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3600, sales: 9 },
    });
  });

  it('gives the apartment price of each neighbourhood in French alphabetical order, null under 5 sales', async () => {
    const prices = await pricesOf('31044');

    expect(prices.neighbourhoods).toEqual([
      { code: ECOLE, medianPricePerSqm: null },
      { code: ZONE, medianPricePerSqm: 3200 },
    ]);
  });

  it('gives each neighbourhood the apartment price of its own page', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/neighbourhoods/${ZONE}/prices`,
    });
    const neighbourhood = NeighbourhoodPricesSchema.parse(response.json());

    expect(neighbourhood.propertyTypes[1]?.price?.medianPricePerSqm).toBe(3200);
  });

  it('gives no price to a commune of one neighbourhood without sales', async () => {
    const prices = await pricesOf('31411');

    expect(prices.period).toEqual({ from: 2021, to: 2025 });
    expect(prices.propertyTypes).toEqual([
      { propertyType: 'house', price: null, years: [] },
      { propertyType: 'apartment', price: null, years: [] },
    ]);
    expect(prices.neighbourhoods).toEqual([
      { code: '314110000', medianPricePerSqm: null },
    ]);
  });

  it('answers no sale, parcel, date or coordinate of its own', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/communes/31044/prices',
    });

    expect(response.body).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(response.body).not.toContain('2021-M');
    expect(response.body).not.toContain(PARCEL);
    expect(response.body).not.toMatch(/43\.0|1\.05|POINT|parcel|mutation/);
  });
});
