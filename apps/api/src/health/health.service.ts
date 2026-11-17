import { Injectable, Logger } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Health } from '@house-atlas/shared';
import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async check(): Promise<Health> {
    try {
      const result = await this.db.execute<{ version: string }>(
        sql`select postgis_lib_version() as version`,
      );
      return {
        status: 'ok',
        database: 'up',
        postgis: result.rows[0]?.version ?? null,
      };
    } catch (error) {
      this.logger.warn(`Base injoignable : ${String(error)}`);
      return { status: 'degraded', database: 'down', postgis: null };
    }
  }
}
