import type { PropertyType } from '@house-atlas/shared';
import { type SQL, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { parcel, propertySale } from '../db/schema.js';
import type { SalesGroup } from './price-masking.js';

export interface Period {
  from: number;
  to: number;
}

const PERIOD_YEARS = 5;

const APARTMENT = 'Appartement';

const DVF_TYPES: Record<string, PropertyType> = {
  Maison: 'house',
  [APARTMENT]: 'apartment',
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

function salesQuery(zones: SQL, { from, to }: Period, aggregate: SQL): SQL {
  const dwellingTypes = typedValues(Object.keys(DVF_TYPES));
  return sql`
    WITH zone AS (${zones}),
    sales_without_point AS MATERIALIZED (
      SELECT s.* FROM ${propertySale} s
      WHERE s.geom IS NULL AND s.parcel_id IS NOT NULL
    ),
    located AS (
      SELECT z.code AS zone_code, s.* FROM zone z
      JOIN ${propertySale} s ON ST_Intersects(z.geom, s.geom)
      UNION ALL
      SELECT z.code AS zone_code, c.* FROM zone z
      JOIN sales_without_point c ON true
      JOIN ${parcel} p ON p.id = c.parcel_id
      WHERE ST_Intersects(z.geom, p.geom)
        AND ST_Intersects(z.geom, ST_PointOnSurface(p.geom))
    ),
    sales AS (
      SELECT d.zone_code, d.property_type,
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
    ${aggregate}
  `;
}

const MEDIAN = sql`percentile_cont(0.5) WITHIN GROUP (ORDER BY price_per_sqm)`;

interface SalesRow {
  property_type: string;
  year: number | null;
  sales: string;
  median: number;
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

export async function salesGroups(
  db: NodePgDatabase,
  area: SQL,
  period: Period,
): Promise<SalesGroup[]> {
  const { rows } = await db.execute<SalesRow>(
    salesQuery(
      area,
      period,
      sql`
        SELECT property_type, year, count(*) AS sales, ${MEDIAN} AS median
        FROM sales
        GROUP BY GROUPING SETS ((property_type), (property_type, year))
      `,
    ),
  );
  return rows.flatMap(salesGroup);
}

export interface ZoneSales {
  code: string;
  sales: number;
  medianPricePerSqm: number;
}

export async function apartmentSalesByZone(
  db: NodePgDatabase,
  zones: SQL,
  period: Period,
): Promise<ZoneSales[]> {
  const { rows } = await db.execute<{
    zone_code: string;
    sales: string;
    median: number;
  }>(
    salesQuery(
      zones,
      period,
      sql`
        SELECT zone_code, count(*) AS sales, ${MEDIAN} AS median
        FROM sales
        WHERE property_type = ${APARTMENT}
        GROUP BY zone_code
      `,
    ),
  );
  return rows.map((row) => ({
    code: row.zone_code,
    sales: Number(row.sales),
    medianPricePerSqm: Number(row.median),
  }));
}

export async function periodEndingWithLatestSale(
  db: NodePgDatabase,
): Promise<Period | null> {
  const [latest] = await db
    .select({
      year: sql<
        number | null
      >`extract(year FROM max(${propertySale.soldOn}))::int`,
    })
    .from(propertySale);
  const to = latest?.year ?? null;
  return to === null ? null : { from: to - PERIOD_YEARS + 1, to };
}
