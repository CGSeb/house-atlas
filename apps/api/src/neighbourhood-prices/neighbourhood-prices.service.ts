import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { NeighbourhoodPrices, PropertyType } from '@house-atlas/shared';
import { eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { irisZone, parcel, propertySale } from '../db/schema.js';
import { type SalesGroup, publishedPrices } from './price-masking.js';

/** Calendar years over which the prices of every neighbourhood are given. */
const PERIOD_YEARS = 5;

const DVF_TYPES: Record<string, PropertyType> = {
  Maison: 'house',
  Appartement: 'apartment',
};

const COMMERCIAL_PREMISES = 'Local industriel. commercial ou assimilé';
const COUNTED_NATURES = [
  'Vente',
  "Vente en l'état futur d'achèvement",
  'Adjudication',
];

const MIN_PRICE = 1000;
const MIN_BUILT_AREA = 9;
const MIN_PRICE_PER_SQM = 500;
const MAX_PRICE_PER_SQM = 20_000;

const typedValues = (values: string[]) =>
  sql.join(
    values.map((value) => sql`${value}`),
    sql`, `,
  );

interface SalesRow {
  property_type: string;
  year: number | null;
  sales: string;
  median: number;
}

/**
 * A sale is a mutation with exactly one house or apartment and no commercial
 * premises, since the global price of several dwellings cannot be split. It
 * lies at its own point, or else at a point of its parcel.
 */
function salesQuery(code: string, { from, to }: { from: number; to: number }) {
  const dwellingTypes = typedValues(Object.keys(DVF_TYPES));
  return sql`
    WITH zone AS (
      SELECT ${irisZone.geom} AS geom FROM ${irisZone}
      WHERE ${irisZone.code} = ${code}
    ),
    located AS (
      SELECT s.* FROM zone z
      JOIN ${propertySale} s ON ST_Intersects(z.geom, s.geom)
      UNION ALL
      SELECT s.* FROM zone z
      JOIN ${parcel} p ON ST_Intersects(z.geom, p.geom)
        AND ST_Intersects(z.geom, ST_PointOnSurface(p.geom))
      JOIN ${propertySale} s ON s.parcel_id = p.id
      WHERE s.geom IS NULL
    ),
    sales AS (
      SELECT d.property_type,
        extract(year FROM d.sold_on)::int AS year,
        d.price / NULLIF(d.built_area, 0) AS price_per_sqm
      FROM located d
      WHERE d.property_type IN (${dwellingTypes})
        AND d.nature IN (${typedValues(COUNTED_NATURES)})
        AND d.sold_on BETWEEN make_date(${from}::int, 1, 1)
          AND make_date(${to}::int, 12, 31)
        AND d.price >= ${MIN_PRICE}
        AND d.built_area >= ${MIN_BUILT_AREA}
        AND d.price / NULLIF(d.built_area, 0)
          BETWEEN ${MIN_PRICE_PER_SQM} AND ${MAX_PRICE_PER_SQM}
        AND NOT EXISTS (
          SELECT 1 FROM ${propertySale} o
          WHERE o.mutation_id = d.mutation_id AND o.line <> d.line
            AND o.property_type IN (${dwellingTypes}, ${COMMERCIAL_PREMISES})
        )
    )
    SELECT property_type, year, count(*) AS sales,
      percentile_cont(0.5) WITHIN GROUP (ORDER BY price_per_sqm) AS median
    FROM sales
    GROUP BY GROUPING SETS ((property_type), (property_type, year))
  `;
}

function salesGroup(row: SalesRow): SalesGroup[] {
  const propertyType = DVF_TYPES[row.property_type];
  return propertyType === undefined
    ? []
    : [
        {
          propertyType,
          year: row.year,
          sales: Number(row.sales),
          medianPricePerSqm: Number(row.median),
        },
      ];
}

@Injectable()
export class NeighbourhoodPricesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /** Median prices per square metre of the houses and apartments sold in an IRIS zone, per type and per year. */
  async findOne(code: string): Promise<NeighbourhoodPrices> {
    const [zone] = await this.db
      .select({ code: irisZone.code })
      .from(irisZone)
      .where(eq(irisZone.code, code));
    if (zone === undefined) {
      throw new NotFoundException(`No neighbourhood ${code}`);
    }
    const period = await this.period();
    const groups = period === null ? [] : await this.salesGroups(code, period);
    return {
      code,
      period,
      propertyTypes: publishedPrices(groups, period),
    };
  }

  /** The calendar years ending with the latest sale loaded, the same for every neighbourhood. */
  private async period(): Promise<NeighbourhoodPrices['period']> {
    const [latest] = await this.db
      .select({
        year: sql<
          number | null
        >`extract(year FROM max(${propertySale.soldOn}))::int`,
      })
      .from(propertySale);
    const to = latest?.year ?? null;
    return to === null ? null : { from: to - PERIOD_YEARS + 1, to };
  }

  private async salesGroups(
    code: string,
    period: { from: number; to: number },
  ): Promise<SalesGroup[]> {
    const { rows } = await this.db.execute<SalesRow>(salesQuery(code, period));
    return rows.flatMap(salesGroup);
  }
}
