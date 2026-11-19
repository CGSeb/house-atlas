import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from '../src/app.module.js';

describe('GET /neighbourhoods/:code (e2e, real PostGIS)', () => {
  let app: NestNodeApplication;

  beforeAll(async () => {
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
  });

  const get = (code: string) =>
    app.inject({ method: 'GET', url: `/neighbourhoods/${code}` });

  it.each([['310440103'], ['2A0040000']])(
    'answers 404 for an IRIS code %s the territory does not hold',
    async (code) => {
      expect((await get(code)).statusCode).toBe(404);
    },
  );

  it.each([
    ['too short', '31044'],
    ['with letters', '31044ABCD'],
    ['too long', '3104401030'],
  ])('refuses a code %s', async (_, code) => {
    expect((await get(code)).statusCode).toBe(400);
  });
});
