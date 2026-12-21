import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  CONSTRUCTION_PERIODS,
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
  constructionYear: number | null;
  diagnoses: number;
}

const inPeriod =
  (year: number | null) =>
  ({ from, to }: (typeof CONSTRUCTION_PERIODS)[number]): boolean =>
    year !== null &&
    (from === null || year >= from) &&
    (to === null || year <= to);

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

function constructionPeriods(
  groups: DiagnosisGroup[],
): Neighbourhood['constructionPeriods'] {
  const counts = CONSTRUCTION_PERIODS.map((period) => ({
    ...period,
    count: diagnosesOf(
      groups.filter(({ constructionYear }) =>
        inPeriod(constructionYear)(period),
      ),
    ),
  }));
  return { diagnoses: countsTotal(counts), counts };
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
      ...(await this.diagnosesIn(neighbourhoodArea(code))),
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
  ): Promise<Pick<Neighbourhood, 'energyLabels' | 'constructionPeriods'>> {
    const groups = await this.diagnosisGroups(area);
    return {
      energyLabels: energyLabels(groups),
      constructionPeriods: constructionPeriods(groups),
    };
  }

  private async diagnosisGroups(area: SQL): Promise<DiagnosisGroup[]> {
    const { rows } = await this.db.execute<{
      energy_label: string | null;
      construction_year: number | null;
      diagnoses: string;
    }>(sql`
      WITH zone AS (${area}),
      located AS (
        SELECT e.energy_label, e.construction_year
        FROM zone z
        JOIN ${building} b ON ST_Intersects(z.geom, b.geom)
        JOIN ${energyDiagnosis} e ON e.rnb_id = b.rnb_id
        UNION ALL
        SELECT e.energy_label, e.construction_year
        FROM zone z
        JOIN ${address} a ON ST_Intersects(z.geom, a.geom)
        JOIN ${energyDiagnosis} e ON e.address_id = a.id
        WHERE NOT EXISTS (
          SELECT 1 FROM ${building} b WHERE b.rnb_id = e.rnb_id
        )
      )
      SELECT energy_label, construction_year, count(*) AS diagnoses
      FROM located
      GROUP BY energy_label, construction_year
    `);
    return rows.map((row) => ({
      energyLabel: row.energy_label,
      constructionYear: row.construction_year,
      diagnoses: Number(row.diagnoses),
    }));
  }
}
