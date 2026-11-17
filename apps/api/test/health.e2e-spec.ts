import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { HealthSchema } from '@house-atlas/shared';
import { inject } from 'vitest';
import { AppModule } from '../src/app.module.js';

describe('GET /health (e2e, real PostGIS)', () => {
  let app: NestNodeApplication;

  beforeAll(async () => {
    process.env['DATABASE_URL'] = inject('databaseUrl');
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

  it('reports the API, the database and PostGIS as up', async () => {
    const result = await app.inject({ method: 'GET', url: '/health' });

    expect(result.statusCode).toBe(200);
    const health = HealthSchema.parse(result.json());
    expect(health).toMatchObject({ status: 'ok', database: 'up' });
    expect(health.postgis).toMatch(/^3\.\d+\.\d+$/);
  });
});
