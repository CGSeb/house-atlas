import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Territory } from '@house-atlas/shared';
import { asc, isNotNull, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { building, energyDiagnosis, irisZone } from '../db/schema.js';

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
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async find(): Promise<Territory> {
    const [neighbourhoods, buildings, diagnoses, outline] = await Promise.all([
      this.db.$count(irisZone),
      this.db.$count(building),
      this.db.$count(
        energyDiagnosis,
        or(
          isNotNull(energyDiagnosis.addressId),
          isNotNull(energyDiagnosis.rnbId),
        ),
      ),
      this.outline(),
    ]);
    return { neighbourhoods, buildings, diagnoses, outline };
  }

  private async outline(): Promise<Territory['outline']> {
    const zones = await this.db
      .select({
        code: irisZone.code,
        name: irisZone.name,
        path: sql<string>`ST_AsSVG(${mercator}, 0, 0)`,
      })
      .from(irisZone)
      .orderBy(asc(irisZone.code));
    const { rows } = await this.db.execute<Extent>(sql`
      SELECT ST_XMin(e) AS min_x, ST_YMin(e) AS min_y,
             ST_XMax(e) AS max_x, ST_YMax(e) AS max_y
      FROM (SELECT ST_Extent(${mercator}) AS e FROM ${irisZone}) AS extent
    `);
    const box = viewBox(rows[0]);
    return box === null ? null : { viewBox: box, zones };
  }
}
