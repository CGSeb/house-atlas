import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  ENERGY_LABELS,
  type Commune,
  type Neighbourhood,
} from '@house-atlas/shared';
import { type SQL, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { neighbourhoodArea } from '../db/areas.js';
import {
  address,
  building,
  energyDiagnosis,
  heatIsland,
  irisZone,
} from '../db/schema.js';
import { IRIS_KINDS } from '../dwellings/dwellings.service.js';
import { housingIn } from './housing.js';
import {
  communeLivingStandard,
  zoneLivingStandard,
} from './living-standard.js';

interface DiagnosisGroup {
  energyLabel: string | null;
  diagnoses: number;
}

const diagnosesOf = (groups: DiagnosisGroup[]): number =>
  groups.reduce((total, { diagnoses }) => total + diagnoses, 0);

const countsTotal = (counts: { count: number }[]): number =>
  counts.reduce((total, { count: value }) => total + value, 0);

function energyLabels(groups: DiagnosisGroup[]): Neighbourhood['energyLabels'] {
  const counts = ENERGY_LABELS.map((label) => ({
    label,
    count: diagnosesOf(
      groups.filter(({ energyLabel }) => energyLabel === label),
    ),
  }));
  return { diagnoses: countsTotal(counts), counts };
}

type DiagnosisAccess = 'index' | 'scan';

const indexAccessGroups = (area: SQL): SQL =>
  sql`
    WITH zone AS MATERIALIZED (${area}),
    addresses_in_zone AS MATERIALIZED (
      SELECT a.id AS id
      FROM zone z
      JOIN ${address} a ON ST_Intersects(z.geom, a.geom)
    ),
    located AS (
      SELECT e.energy_label
      FROM zone z
      JOIN ${building} b ON ST_Intersects(z.geom, b.geom)
      JOIN ${energyDiagnosis} e ON e.rnb_id = b.rnb_id
      UNION ALL
      SELECT e.energy_label
      FROM addresses_in_zone az
      JOIN ${energyDiagnosis} e ON e.address_id = az.id
      LEFT JOIN ${building} b ON b.rnb_id = e.rnb_id
      WHERE b.rnb_id IS NULL
    )
    SELECT energy_label, count(*) AS diagnoses
    FROM located
    GROUP BY energy_label
  `;

const scanAccessGroups = (area: SQL): SQL =>
  sql`
    WITH zone AS MATERIALIZED (${area}),
    addresses_in_zone AS MATERIALIZED (
      SELECT a.id AS id
      FROM zone z
      JOIN ${address} a ON ST_Intersects(z.geom, a.geom)
    ),
    located AS (
      SELECT e.energy_label
      FROM ${energyDiagnosis} e
      LEFT JOIN ${building} b ON b.rnb_id = e.rnb_id
      LEFT JOIN addresses_in_zone az ON az.id = e.address_id
      WHERE (
        b.rnb_id IS NOT NULL
        AND ST_Intersects((SELECT ST_Union(z.geom) FROM zone z), b.geom)
      )
         OR (az.id IS NOT NULL AND b.rnb_id IS NULL)
    )
    SELECT energy_label, count(*) AS diagnoses
    FROM located
    GROUP BY energy_label
  `;

const MEDIUM_HEAT_ISLAND = 6.5;
const HIGH_HEAT_ISLAND = 7.5;

function heatIslandLevel(
  intensity: number,
): NonNullable<Neighbourhood['heatIsland']>['level'] {
  if (intensity >= HIGH_HEAT_ISLAND) return 'high';
  return intensity >= MEDIUM_HEAT_ISLAND ? 'medium' : 'low';
}

function heatIslandOf(rounded: string | null): Neighbourhood['heatIsland'] {
  if (rounded === null) return null;
  const intensity = Number(rounded);
  return { intensity, level: heatIslandLevel(intensity) };
}

@Injectable()
export class NeighbourhoodsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /** An IRIS zone with its buildings and the distributions of the energy diagnoses located in it. */
  async findOne(code: string): Promise<Neighbourhood> {
    const [zone] = await this.db
      .select({
        code: irisZone.code,
        name: irisZone.name,
        kind: irisZone.kind,
        communeCode: irisZone.communeCode,
        communeName: sql<string | null>`(
          SELECT ${address.city} FROM ${address}
          WHERE ${address.communeCode} = ${irisZone.communeCode}
          GROUP BY ${address.city}
          ORDER BY count(*) DESC, ${address.city}
          LIMIT 1
        )`,
        buildings: sql<number>`(
          SELECT count(*) FROM ${building}
          WHERE ST_Intersects(${irisZone.geom}, ${building.geom})
        )`.mapWith(Number),
        heatIntensity: sql<string | null>`(
          SELECT round(${heatIsland.intensity}::numeric, 1)::text
          FROM ${heatIsland}
          WHERE ${heatIsland.areaCode} = left(${irisZone.code}, 7)
        )`,
      })
      .from(irisZone)
      .where(eq(irisZone.code, code));

    if (zone === undefined) {
      throw new NotFoundException(`No neighbourhood ${code}`);
    }
    const { heatIntensity, ...fields } = zone;
    const kind = IRIS_KINDS[zone.kind] ?? null;
    return {
      ...fields,
      kind,
      ...(await this.diagnosesIn(neighbourhoodArea(code), 'index')),
      heatIsland: heatIslandOf(heatIntensity),
      housing: await housingIn(this.db, [code], 'neighbourhood'),
      livingStandard: await zoneLivingStandard(
        this.db,
        code,
        zone.communeCode,
        kind === 'wholeCommune',
      ),
    };
  }

  communeLivingStandard(code: string): Promise<Commune['livingStandard']> {
    return communeLivingStandard(this.db, code);
  }

  communeHousing(codes: string[]): Promise<Neighbourhood['housing']> {
    return housingIn(this.db, codes, 'commune');
  }

  async diagnosesIn(
    area: SQL,
    access: DiagnosisAccess,
  ): Promise<Pick<Neighbourhood, 'energyLabels'>> {
    const groups = await this.diagnosisGroups(area, access);
    return {
      energyLabels: energyLabels(groups),
    };
  }

  private async diagnosisGroups(
    area: SQL,
    access: DiagnosisAccess,
  ): Promise<DiagnosisGroup[]> {
    const { rows } = await this.db.execute<{
      energy_label: string | null;
      diagnoses: string;
    }>(access === 'index' ? indexAccessGroups(area) : scanAccessGroups(area));
    return rows.map((row) => ({
      energyLabel: row.energy_label,
      diagnoses: Number(row.diagnoses),
    }));
  }
}
