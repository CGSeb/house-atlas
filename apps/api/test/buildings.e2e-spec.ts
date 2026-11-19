import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from '../src/app.module.js';

describe('GET /buildings/:rnbId (e2e, real PostGIS)', () => {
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

  const get = (rnbId: string) =>
    app.inject({ method: 'GET', url: `/buildings/${rnbId}` });

  it('answers 404 for a building the territory does not hold', async () => {
    expect((await get('1K3ZEF251TEQ')).statusCode).toBe(404);
  });

  it.each([
    ['too short', 'ABC'],
    ['in lower case', '1k3zef251teq'],
  ])('refuses an identifier %s', async (_, rnbId) => {
    expect((await get(rnbId)).statusCode).toBe(400);
  });
});
