import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { DwellingSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  building,
  buildingAddress,
  energyDiagnosis,
  irisZone,
  parcel,
  sourceExtract,
} from '../src/db/schema.js';
import { NO_DETAILS } from './collective-app.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number, south: number): string => {
  const [east, north] = [west + 0.01, south + 0.01];
  return `SRID=4326;MULTIPOLYGON(((${west} ${south}, ${east} ${south}, ${east} ${north}, ${west} ${north}, ${west} ${south})))`;
};
const point = (lon: number, lat: number) => `SRID=4326;POINT(${lon} ${lat})`;

const place = (
  id: string,
  number: string,
  parcelIds: string[],
  geom: string,
) => ({
  id,
  communeCode: id.slice(0, 5),
  number,
  street: id.startsWith('31044') ? 'Rue Floréal' : 'Chemin de Savignac',
  postcode: id.startsWith('31044') ? '31130' : '31320',
  city: id.startsWith('31044') ? 'Balma' : 'Pechbusque',
  parcelIds,
  geom,
});

const diagnosis = (
  id: string,
  [issuedOn, energyLabel, constructionYear]: [
    string,
    string | null,
    number | null,
  ],
  link: { addressId?: string; rnbId?: string },
) => ({
  id,
  communeCode: '31044',
  issuedOn,
  energyLabel,
  climateLabel: energyLabel,
  buildingType: 'maison',
  constructionYear,
  livingArea: 79,
  ...link,
});

const OWN = { addressId: '31044_0329_00018' };
const OF_BUILDING = { rnbId: 'FLOREAL00001' };

async function fillTerritory(url: string): Promise<void> {
  const db = drizzle(url);
  await db.insert(irisZone).values([
    {
      code: '310440103',
      communeCode: '31044',
      name: 'Centre Ancien',
      kind: 'H',
      geom: square(1.49, 43.61),
    },
    {
      code: '314110000',
      communeCode: '31411',
      name: 'Pechbusque',
      kind: 'Z',
      geom: square(1.45, 43.52),
    },
  ]);
  await db.insert(parcel).values({
    id: '310440000AB0123',
    communeCode: '31044',
    area: 512,
    geom: square(1.49, 43.61),
  });
  await db
    .insert(address)
    .values([
      place(
        '31044_0329_00018',
        '18',
        ['310440000AB0999', '310440000AB0123'],
        point(1.495, 43.614),
      ),
      place('31044_0329_00014', '14', [], point(1.496, 43.614)),
      place('31411_0110_00008', '8', [], point(1.455, 43.525)),
      place('31411_0110_00002', '2', [], point(1.47, 43.5)),
    ]);
  await db.insert(building).values({
    rnbId: 'FLOREAL00001',
    status: 'constructed',
    geom: point(1.496, 43.614),
  });
  await db
    .insert(buildingAddress)
    .values({ rnbId: 'FLOREAL00001', addressId: '31044_0329_00014' });
  await db
    .insert(energyDiagnosis)
    .values([
      diagnosis('2131E0000001E', ['2021-09-01', 'E', null], OWN),
      diagnosis('2331E0000002D', ['2023-03-01', 'D', 1990], OWN),
      diagnosis('2431E0000003X', ['2024-05-01', null, 2005], OWN),
      diagnosis('2231E0000004C', ['2022-06-01', 'C', 1980], OF_BUILDING),
      diagnosis('2531E0000005X', ['2025-01-15', null, 2015], OF_BUILDING),
    ]);
  await db.insert(sourceExtract).values([
    { source: 'ban', retrievedOn: '2026-11-18' },
    { source: 'dpe', retrievedOn: '2026-11-20' },
  ]);
  await db.$client.end();
}

describe('GET /dwellings/:addressId sheet (e2e, real PostGIS)', () => {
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

  const dwellingOf = async (addressId: string) => {
    const response = await app.inject({
      method: 'GET',
      url: `/dwellings/${addressId}`,
    });
    expect(response.statusCode).toBe(200);
    return DwellingSchema.parse(response.json());
  };

  it('shows the latest labelled diagnosis of the address, counts the others and keeps their most recent year', async () => {
    const dwelling = await dwellingOf('31044_0329_00018');

    expect(dwelling.diagnosis).toEqual({
      scope: 'address',
      issuedOn: '2023-03-01',
      energyLabel: 'D',
      climateLabel: 'D',
      buildingType: 'maison',
      livingArea: 79,
      isNew: false,
      othersAtAddress: 2,
      details: NO_DETAILS,
    });
    expect(dwelling.constructionYear).toBe(2005);
  });

  it('gives every parcel the address names, with its area when the cadastre holds it, and its IRIS zone', async () => {
    const dwelling = await dwellingOf('31044_0329_00018');

    expect(dwelling.parcels).toEqual([
      { id: '310440000AB0123', area: 512 },
      { id: '310440000AB0999', area: null },
    ]);
    expect(dwelling.iris).toEqual({
      code: '310440103',
      name: 'Centre Ancien',
      kind: 'housing',
      commune: 'Balma',
    });
    expect(dwelling.retrievedOn).toEqual({
      ban: '2026-11-18',
      dpe: '2026-11-20',
    });
  });

  it('falls back on the latest labelled diagnosis of the building when the address has none', async () => {
    const dwelling = await dwellingOf('31044_0329_00014');

    expect(dwelling.address.rnbId).toBe('FLOREAL00001');
    expect(dwelling.diagnosis).toEqual(
      expect.objectContaining({
        scope: 'building',
        issuedOn: '2022-06-01',
        energyLabel: 'C',
        othersAtAddress: 0,
      }),
    );
    expect(dwelling.constructionYear).toBe(1980);
  });

  it('presents a commune Insee does not split as such', async () => {
    const dwelling = await dwellingOf('31411_0110_00008');

    expect(dwelling.iris).toEqual({
      code: '314110000',
      name: 'Pechbusque',
      kind: 'wholeCommune',
      commune: 'Pechbusque',
    });
  });

  it('says what the data lacks: no diagnosis, building, parcel nor IRIS zone', async () => {
    const dwelling = await dwellingOf('31411_0110_00002');

    expect(dwelling).toMatchObject({
      diagnosis: null,
      constructionYear: null,
      buildingDetails: null,
      condominium: null,
      parcels: [],
      iris: null,
    });
    expect(dwelling.address.rnbId).toBeNull();
  });
});
