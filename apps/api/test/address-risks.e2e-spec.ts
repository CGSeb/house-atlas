import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AddressRisksSchema } from '@house-atlas/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  address,
  clayExposureZone,
  communeHazard,
  communeListedRisk,
  naturalDisasterOrder,
  noiseExposureZone,
  preventionPlan,
} from '../src/db/schema.js';
import { type TestDatabase, createTestDatabase } from './database.js';

const square = (west: number, south: number, side = 0.1): string => {
  const [east, north] = [west + side, south + side];
  return `SRID=4326;MULTIPOLYGON(((${west} ${south}, ${east} ${south}, ${east} ${north}, ${west} ${north}, ${west} ${south})))`;
};

const place = (id: string, communeCode: string, geom: string) => ({
  id,
  communeCode,
  street: 'Rue Floréal',
  city: communeCode === '31044' ? 'Balma' : 'Pechbusque',
  parcelIds: [],
  geom,
});

const listed = (code: string, label: string, familyCode = code) => ({
  communeCode: '31044',
  code,
  label,
  familyCode,
});

const plan = (
  procedureCode: string,
  kind: string,
  [state, approvedOn]: [string, string | null],
  risks = ['Inondation'],
) => ({
  communeCode: '31044',
  procedureCode,
  kind,
  name: `PPR ${procedureCode}`,
  risks,
  state,
  approvedOn,
});

const order = (orderId: string, typeCode: string, publishedOn: string) => ({
  communeCode: '31044',
  orderId,
  typeCode,
  typeLabel:
    typeCode === 'SEC' ? 'Sécheresse' : 'Inondations et/ou coulées de boue',
  publishedOn,
});

describe('GET /dwellings/:addressId/risks (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = drizzle(database.url);
    await db
      .insert(address)
      .values([
        place('31044_0001_00001', '31044', 'SRID=4326;POINT(1.05 43.05)'),
        place('31044_0001_00002', '31044', 'SRID=4326;POINT(1.15 43.15)'),
        place('31411_0001_00001', '31411', 'SRID=4326;POINT(3.05 45.05)'),
        place('31999_0001_00001', '31999', 'SRID=4326;POINT(5.05 45.05)'),
      ]);
    await db.insert(clayExposureZone).values([
      { communeCode: '31044', level: 2, geom: square(1, 43, 0.2) },
      { communeCode: '31044', level: 3, geom: square(1, 43) },
    ]);
    await db.insert(noiseExposureZone).values([
      {
        communeCode: '31044',
        infrastructure: 'road',
        lowDb: 55,
        highDb: 60,
        geom: square(1, 43),
      },
      {
        communeCode: '31044',
        infrastructure: 'road',
        lowDb: 65,
        highDb: 70,
        geom: square(1, 43, 0.2),
      },
      {
        communeCode: '31044',
        infrastructure: 'rail',
        lowDb: 75,
        highDb: null,
        geom: square(1.1, 43.1),
      },
    ]);
    await db.insert(communeHazard).values([
      { communeCode: '31044', seismicZone: 2, radonClass: 3 },
      { communeCode: '31411', seismicZone: null, radonClass: null },
    ]);
    await db
      .insert(communeListedRisk)
      .values([
        listed('11', 'Inondation'),
        listed('112', "Par une crue à débordement lent de cours d'eau", '11'),
        listed('13', 'Séisme'),
        listed('18', 'Radon'),
        listed('23', 'Rupture de barrage'),
      ]);
    await db
      .insert(preventionPlan)
      .values([
        plan(
          'OLD',
          'natural',
          ['Opposable', '2005-08-30'],
          ['Mouvement de terrain'],
        ),
        plan('NEW', 'natural', ['Opposable', '2007-11-09']),
        plan('MINE', 'mining', ['Opposable', '2010-01-01'], ['Risque minier']),
        plan(
          'DRAFT',
          'technological',
          ['Prescrit', null],
          ['Risque industriel'],
        ),
        plan('GONE', 'natural', ['Caduque', '2001-01-01']),
      ]);
    await db
      .insert(naturalDisasterOrder)
      .values([
        order('A', 'ICB', '1990-03-23'),
        order('B', 'SEC', '1991-08-30'),
        order('C', 'SEC', '2023-06-10'),
        order('D', 'ICB', '2009-07-01'),
      ]);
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

  const get = (addressId: string) =>
    app.inject({ method: 'GET', url: `/dwellings/${addressId}/risks` });

  const risksOf = async (addressId: string) => {
    const response = await get(addressId);
    expect(response.statusCode).toBe(200);
    return AddressRisksSchema.parse(response.json());
  };

  it('gives every risk of the address and of its commune', async () => {
    const risks = await risksOf('31044_0001_00001');

    expect(risks).toEqual({
      communeCode: '31044',
      clayExposure: 'high',
      seismicZone: 2,
      radonClass: 3,
      noiseExposure: { road: { low: 65, high: 70 }, rail: null },
      naturalRisks: [
        {
          code: '11',
          label: 'Inondation',
          subtypes: ["Par une crue à débordement lent de cours d'eau"],
        },
      ],
      technologicalRisks: [
        { code: '23', label: 'Rupture de barrage', subtypes: [] },
      ],
      preventionPlans: [
        {
          name: 'PPR NEW',
          risks: ['Inondation'],
          state: 'inForce',
          approvedOn: '2007-11-09',
        },
        {
          name: 'PPR OLD',
          risks: ['Mouvement de terrain'],
          state: 'inForce',
          approvedOn: '2005-08-30',
        },
        {
          name: 'PPR MINE',
          risks: ['Risque minier'],
          state: 'inForce',
          approvedOn: '2010-01-01',
        },
        {
          name: 'PPR DRAFT',
          risks: ['Risque industriel'],
          state: 'inPreparation',
          approvedOn: null,
        },
      ],
      disasters: [
        {
          label: 'Sécheresse',
          orders: 2,
          latestPublishedOn: '2023-06-10',
        },
        {
          label: 'Inondations et/ou coulées de boue',
          orders: 2,
          latestPublishedOn: '2009-07-01',
        },
      ],
    });
  });

  it('gives the exposure of the zone holding the point', async () => {
    const risks = await risksOf('31044_0001_00002');

    expect(risks.clayExposure).toBe('medium');
    expect(risks.noiseExposure).toEqual({
      road: { low: 65, high: 70 },
      rail: { low: 75, high: null },
    });
  });

  it('keeps the road and rail exposure of an address independent', async () => {
    const risks = await risksOf('31044_0001_00001');

    expect(risks.noiseExposure.road).toEqual({ low: 65, high: 70 });
    expect(risks.noiseExposure.rail).toBeNull();
  });

  it('says what is missing for a commune without data', async () => {
    const risks = await risksOf('31411_0001_00001');

    expect(risks).toEqual({
      communeCode: '31411',
      clayExposure: null,
      seismicZone: null,
      radonClass: null,
      noiseExposure: { road: null, rail: null },
      naturalRisks: [],
      technologicalRisks: [],
      preventionPlans: [],
      disasters: [],
    });
  });

  it('says what is missing for a commune the risk sources do not hold', async () => {
    const risks = await risksOf('31999_0001_00001');

    expect(risks.seismicZone).toBeNull();
    expect(risks.radonClass).toBeNull();
  });

  it('answers 404 for an address the territory does not hold', async () => {
    expect((await get('31044_0329_00018')).statusCode).toBe(404);
  });

  it('refuses an identifier holding a forbidden character', async () => {
    expect((await get('31044-0329-00018')).statusCode).toBe(400);
  });
});
