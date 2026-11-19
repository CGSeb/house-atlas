import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Building } from '@house-atlas/shared';
import { eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { AddressSearchService } from '../address-search/address-search.service.js';
import { building, energyDiagnosis } from '../db/schema.js';

@Injectable()
export class BuildingsService {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    private readonly addressSearchService: AddressSearchService,
  ) {}

  /** A building with the labels of its latest published diagnosis, as the map colors it. */
  async findOne(rnbId: string): Promise<Building> {
    const [found] = await this.db
      .select({
        rnbId: building.rnbId,
        energyLabel: sql<string | null>`latest.energy_label`,
        constructionYear: sql<number | null>`latest.construction_year`.mapWith(
          Number,
        ),
      })
      .from(building)
      .leftJoin(
        sql`LATERAL (
          SELECT ${energyDiagnosis.energyLabel} AS energy_label,
                 ${energyDiagnosis.constructionYear} AS construction_year
          FROM ${energyDiagnosis}
          WHERE ${energyDiagnosis.rnbId} = ${building.rnbId}
            AND ${energyDiagnosis.energyLabel} IS NOT NULL
          ORDER BY ${energyDiagnosis.issuedOn} DESC NULLS LAST, ${energyDiagnosis.id}
          LIMIT 1
        ) latest`,
        sql`true`,
      )
      .where(eq(building.rnbId, rnbId));

    if (found === undefined) {
      throw new NotFoundException(`No building ${rnbId}`);
    }
    return {
      ...found,
      addresses: await this.addressSearchService.ofBuilding(rnbId),
    };
  }
}
