import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { HealthSchema } from '@house-atlas/shared';
import { AppModule } from '../src/app.module.js';
import { HealthService } from '../src/health/health.service.js';

describe('GET /health (e2e)', () => {
  let app: NestNodeApplication;

  beforeEach(async () => {
    // Le pool pg ne se connecte qu'à la première requête : une URL fictive suffit.
    process.env.DATABASE_URL ??= 'postgres://user:pass@localhost:1/none';

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(HealthService)
      .useValue({
        check: () =>
          Promise.resolve({ status: 'ok', database: 'up', postgis: '3.6.1' }),
      })
      .compile();

    app = moduleRef.createNestApplication<NestNodeApplication>(
      new NodeAdapter(),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns a body that matches the shared schema', async () => {
    const result = await app.inject({ method: 'GET', url: '/health' });

    expect(result.statusCode).toBe(200);
    expect(HealthSchema.parse(result.json())).toEqual({
      status: 'ok',
      database: 'up',
      postgis: '3.6.1',
    });
  });
});
