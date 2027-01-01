import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { NeighbourhoodPricesSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { irisZone, parcel, propertySale } from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const ZONE = '310440103';
const EMPTY_ZONE = '310440104';
const OVERLAP_ZONE = '310440105';
const square = (west: number, south: number, side = 0.1): string => {
  const [east, north] = [west + side, south + side];
  return `SRID=4326;MULTIPOLYGON(((${west} ${south}, ${east} ${south}, ${east} ${north}, ${west} ${north}, ${west} ${south})))`;
};
const INSIDE = 'SRID=4326;POINT(1.05 43.05)';
const OUTSIDE = 'SRID=4326;POINT(2.05 44.05)';
const PARCEL = '31044000AB0001';
const OVERLAP_PARCEL = '31044000AB0002';

type Sale = typeof propertySale.$inferInsert;
let mutations = 0;

function mutation(
  soldOn: string,
  price: number | null,
  lines: Partial<Sale>[],
  nature = 'Vente',
): Sale[] {
  mutations += 1;
  return lines.map((line, index) => ({
    mutationId: `2021-M${mutations}`,
    line: index + 1,
    soldOn,
    nature,
    price,
    communeCode: '31044',
    geom: INSIDE,
    ...line,
  }));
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
  Array.from({ length: sales }, () =>
    mutation(`${year}-06-15`, perSqm * 100, [
      house,
      { propertyType: 'Dépendance' },
    ]),
  ).flat(),
);

const apartments = [
  ...mutation('2021-03-01', 140_000, [apartment]),
  ...mutation('2022-03-01', 150_000, [apartment]),
  ...mutation('2023-03-01', 160_000, [apartment]),
  ...mutation(
    '2023-05-01',
    165_000,
    [apartment],
    "Vente en l'état futur d'achèvement",
  ),
  ...mutation('2024-03-01', 170_000, [apartment]),
  ...mutation('2025-05-01', 175_000, [apartment], 'Adjudication'),
  ...mutation('2025-03-01', 180_000, [
    { ...apartment, geom: null, parcelId: PARCEL },
  ]),
  ...mutation('2025-04-01', 300_000, [apartment, apartment]),
  ...mutation('2025-04-01', 300_000, [
    apartment,
    { propertyType: 'Local industriel. commercial ou assimilé' },
  ]),
  ...mutation('2025-04-01', 150_000, [apartment], 'Echange'),
  ...mutation('2025-04-01', 150_000, [{ ...apartment, builtArea: 5 }]),
  ...mutation('2025-04-01', 2_000_000, [apartment]),
  ...mutation('2025-04-01', 500, [apartment]),
  ...mutation('2020-04-01', 150_000, [apartment]),
  ...mutation('2025-04-01', 150_000, [{ ...apartment, geom: OUTSIDE }]),
  ...mutation('2025-04-01', 150_000, [{ ...apartment, geom: null }]),
  ...mutation('2025-04-01', null, [apartment]),
  ...mutation('2025-04-01', 150_000, [{ ...apartment, builtArea: null }]),
  ...Array.from({ length: 5 }, () =>
    mutation('2025-06-01', 150_000, [
      { ...apartment, geom: null, parcelId: OVERLAP_PARCEL },
    ]),
  ).flat(),
];

describe('GET /neighbourhoods/:code/prices (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db.insert(irisZone).values([
      {
        code: ZONE,
        communeCode: '31044',
        name: 'Centre',
        kind: 'H',
        geom: square(1, 43),
      },
      {
        code: EMPTY_ZONE,
        communeCode: '31044',
        name: 'Vide',
        kind: 'H',
        geom: square(3, 45),
      },
      {
        code: OVERLAP_ZONE,
        communeCode: '31044',
        name: 'Chevauche',
        kind: 'H',
        geom: square(1.06, 43),
      },
    ]);
    await db.insert(parcel).values({
      id: PARCEL,
      communeCode: '31044',
      geom: square(1.01, 43.01, 0.01),
    });
    await db.insert(parcel).values({
      id: OVERLAP_PARCEL,
      communeCode: '31044',
      geom: square(1.08, 43.05, 0.1),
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

  const get = (code: string) =>
    app.inject({ method: 'GET', url: `/neighbourhoods/${code}/prices` });

  it('gives the median price of the houses, by year, hiding the year that would give a hidden one away', async () => {
    const response = await get(ZONE);

    expect(response.statusCode).toBe(200);
    const prices = NeighbourhoodPricesSchema.parse(response.json());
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

  it('counts only the sales of one dwelling, and hides every year under 5 sales', async () => {
    const prices = NeighbourhoodPricesSchema.parse((await get(ZONE)).json());

    expect(prices.propertyTypes[1]).toEqual({
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3300, sales: 7 },
      years: [2021, 2022, 2023, 2024, 2025].map((year) => ({
        year,
        price: null,
      })),
    });
  });

  it('counts a parcel spanning two zones in the one zone that holds its surface point, once per distinct sale', async () => {
    const prices = NeighbourhoodPricesSchema.parse(
      (await get(OVERLAP_ZONE)).json(),
    );

    expect(prices.propertyTypes[1]).toEqual({
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3000, sales: 5 },
      years: [
        ...[2021, 2022, 2023, 2024].map((year) => ({ year, price: null })),
        { year: 2025, price: { medianPricePerSqm: 3000, sales: 5 } },
      ],
    });
  });

  it('answers no sale, parcel, date or coordinate of its own', async () => {
    const body = (await get(ZONE)).body;

    expect(body).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(body).not.toContain('2021-M');
    expect(body).not.toContain(PARCEL);
    expect(body).not.toMatch(/43\.0|1\.05|POINT|parcel|mutation|soldOn/);
  });

  it('gives the same period to a neighbourhood without sales', async () => {
    const prices = NeighbourhoodPricesSchema.parse(
      (await get(EMPTY_ZONE)).json(),
    );

    expect(prices.period).toEqual({ from: 2021, to: 2025 });
    expect(prices.propertyTypes).toEqual([
      { propertyType: 'house', price: null, years: [] },
      { propertyType: 'apartment', price: null, years: [] },
    ]);
  });

  it('answers 404 for an IRIS code the territory does not hold', async () => {
    expect((await get('310449999')).statusCode).toBe(404);
  });

  it('refuses a code that is not an IRIS one', async () => {
    expect((await get('31044ABCD')).statusCode).toBe(400);
  });
});
