import { Injectable, Logger } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { type Territory, TerritorySchema } from '@house-atlas/shared';
import type { EmptyRelations } from 'drizzle-orm';
import { asc, eq, isNotNull, or, sql } from 'drizzle-orm';
import type {
  NodePgDatabase,
  NodePgTransaction,
} from 'drizzle-orm/node-postgres';
import {
  building,
  energyDiagnosis,
  irisZone,
  territoryCache,
  territoryVersion,
} from '../db/schema.js';

const OUTLINE_TOLERANCE_METRES = 10;

const mercator = sql`ST_Simplify(ST_Transform(${irisZone.geom}, 3857), ${OUTLINE_TOLERANCE_METRES})`;

interface Extent {
  min_x: number | null;
  min_y: number | null;
  max_x: number | null;
  max_y: number | null;
}

function viewBox(extent: Extent | undefined): string | null {
  if (extent === undefined) return null;
  const { min_x: minX, min_y: minY, max_x: maxX, max_y: maxY } = extent;
  if (minX === null || minY === null || maxX === null || maxY === null) {
    return null;
  }
  return [minX, -maxY, maxX - minX, maxY - minY]
    .map((value) => Math.round(value))
    .join(' ');
}

@Injectable()
export class TerritoryService {
  private readonly logger = new Logger(TerritoryService.name);

  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async find(): Promise<Territory> {
    const cached = await this.readCache();
    return cached ?? (await this.recompute());
  }

  private async readCache(): Promise<Territory | null> {
    const [row] = await this.db
      .select({
        payload: territoryCache.payload,
        cached: territoryCache.version,
        current: territoryVersion.version,
      })
      .from(territoryCache)
      .leftJoin(territoryVersion, eq(territoryCache.id, territoryVersion.id));
    if (row === undefined || row.cached !== (row.current ?? 0)) return null;
    const parsed = TerritorySchema.safeParse(row.payload);
    return parsed.success ? parsed.data : null;
  }

  private async recompute(): Promise<Territory> {
    const { territory, version } = await this.db.transaction(
      async (tx) => {
        await tx.execute(
          sql`LOCK TABLE ${irisZone}, ${building}, ${energyDiagnosis} IN ACCESS SHARE MODE`,
        );
        const [counter] = await tx
          .select({ version: territoryVersion.version })
          .from(territoryVersion);
        const neighbourhoods = await tx.$count(irisZone);
        const buildings = await tx.$count(building);
        const diagnoses = await tx.$count(
          energyDiagnosis,
          or(
            isNotNull(energyDiagnosis.addressId),
            isNotNull(energyDiagnosis.rnbId),
          ),
        );
        const outline = await this.outline(tx);
        return {
          territory: { neighbourhoods, buildings, diagnoses, outline },
          version: counter?.version ?? 0,
        };
      },
      { isolationLevel: 'repeatable read' },
    );
    try {
      await this.publish(territory, version);
    } catch (error) {
      this.logger.warn(`Territory cache not written: ${String(error)}`);
    }
    return territory;
  }

  private async publish(territory: Territory, version: number): Promise<void> {
    await this.db
      .insert(territoryCache)
      .values({ id: 1, payload: territory, version })
      .onConflictDoUpdate({
        target: territoryCache.id,
        set: {
          payload: sql`excluded.payload`,
          version: sql`excluded.version`,
        },
        setWhere: sql`${territoryCache.version} <= excluded.version`,
      });
  }

  private async outline(
    tx: NodePgTransaction<EmptyRelations>,
  ): Promise<Territory['outline']> {
    const zones = await tx
      .select({
        code: irisZone.code,
        name: irisZone.name,
        path: sql<string>`ST_AsSVG(${mercator}, 0, 0)`,
      })
      .from(irisZone)
      .orderBy(asc(irisZone.code));
    const { rows } = await tx.execute<Extent>(sql`
      SELECT ST_XMin(e) AS min_x, ST_YMin(e) AS min_y,
             ST_XMax(e) AS max_x, ST_YMax(e) AS max_y
      FROM (SELECT ST_Extent(${mercator}) AS e FROM ${irisZone}) AS extent
    `);
    const box = viewBox(rows[0]);
    return box === null ? null : { viewBox: box, zones };
  }
}
