import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  BUILDING_USAGE_BY_BDNB_LABEL,
  type Building,
} from '@house-atlas/shared';
import { eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { AddressSearchService } from '../address-search/address-search.service.js';
import {
  building,
  buildingCharacteristics,
  energyDiagnosis,
} from '../db/schema.js';

const knownHeight = sql<
  number | null
>`CASE WHEN ${buildingCharacteristics.height} >= 0.5 THEN ${buildingCharacteristics.height} END`;

const buildingLevelCount = sql<number | null>`CASE
  WHEN ${buildingCharacteristics.levelCount} >= 1
    AND ${buildingCharacteristics.groupBuildingCount} = 1
  THEN ${buildingCharacteristics.levelCount}
END`;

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
        height: knownHeight,
        levelCount: buildingLevelCount,
        diagnosisDate: sql<string | null>`latest.issued_on::text`,
        usage: buildingCharacteristics.usage,
      })
      .from(building)
      .leftJoin(
        buildingCharacteristics,
        eq(buildingCharacteristics.rnbId, building.rnbId),
      )
      .leftJoin(
        sql`LATERAL (
          SELECT ${energyDiagnosis.energyLabel} AS energy_label,
                 ${energyDiagnosis.constructionYear} AS construction_year,
                 ${energyDiagnosis.issuedOn} AS issued_on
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
    const { usage, ...rest } = found;
    return {
      ...rest,
      usage:
        usage === null ? null : (BUILDING_USAGE_BY_BDNB_LABEL[usage] ?? null),
      addresses: await this.addressSearchService.ofBuilding(rnbId),
    };
  }
}
