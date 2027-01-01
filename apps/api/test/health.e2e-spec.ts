import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { HealthSchema } from '@house-atlas/shared';
import pg from 'pg';
import { inject } from 'vitest';
import { AppModule } from '../src/app.module.js';
import type { Env } from '../src/config/env.js';

describe('GET /health (e2e, real PostGIS)', () => {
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

  it('runs on the test database', () => {
    const config = app.get<ConfigService<Env, true>>(ConfigService);
    const databaseName = (url: string): string => new URL(url).pathname;
    expect(databaseName(config.get('DATABASE_URL', { infer: true }))).toBe(
      databaseName(inject('databaseUrl')),
    );
  });

  it('reports the API, the database and PostGIS as up', async () => {
    const result = await app.inject({ method: 'GET', url: '/health' });

    expect(result.statusCode).toBe(200);
    const health = HealthSchema.parse(result.json());
    expect(health).toMatchObject({ status: 'ok', database: 'up' });
    expect(health.postgis).toMatch(/^3\.\d+\.\d+$/);
  });

  it('reports the PostGIS version installed in the database', async () => {
    const client = new pg.Client({ connectionString: inject('databaseUrl') });
    await client.connect();
    const installed = await client.query<{ version: string }>(
      'SELECT postgis_lib_version() AS version',
    );
    await client.end();

    const result = await app.inject({ method: 'GET', url: '/health' });

    expect(HealthSchema.parse(result.json()).postgis).toBe(
      installed.rows[0]?.version,
    );
  });
});
