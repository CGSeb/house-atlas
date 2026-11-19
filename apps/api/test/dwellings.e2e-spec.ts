import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from '../src/app.module.js';

describe('GET /dwellings/:addressId (e2e, real PostGIS)', () => {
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

  const get = (addressId: string) =>
    app.inject({ method: 'GET', url: `/dwellings/${addressId}` });

  it('answers 404 for an address the territory does not hold', async () => {
    expect((await get('31044_0329_00018')).statusCode).toBe(404);
  });

  it.each([
    ['holding a forbidden character', '31044-0329-00018'],
    ['too long', 'a'.repeat(65)],
  ])('refuses an identifier %s', async (_, addressId) => {
    expect((await get(addressId)).statusCode).toBe(400);
  });
});
