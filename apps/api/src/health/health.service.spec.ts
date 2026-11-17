import { HealthSchema } from '@house-atlas/shared';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { HealthService } from './health.service.js';

function serviceWith(execute: ReturnType<typeof vi.fn>) {
  return new HealthService({ execute } as unknown as NodePgDatabase);
}

describe('HealthService', () => {
  it('reports the PostGIS version when the database answers', async () => {
    const service = serviceWith(
      vi.fn().mockResolvedValue({ rows: [{ version: '3.6.1' }] }),
    );

    const health = await service.check();

    expect(health).toEqual({ status: 'ok', database: 'up', postgis: '3.6.1' });
    expect(HealthSchema.parse(health)).toEqual(health);
  });

  it('reports a degraded status when the database is down', async () => {
    const service = serviceWith(
      vi.fn().mockRejectedValue(new Error('connect ECONNREFUSED')),
    );

    const health = await service.check();

    expect(health).toEqual({
      status: 'degraded',
      database: 'down',
      postgis: null,
    });
  });
});
