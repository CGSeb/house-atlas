import { sqlString } from '../sql.ts';

export interface Nomenclature {
  codes: Readonly<Record<string, string>>;
  byPrefix?: boolean;
  blanks: readonly string[];
  unknown: string | null;
}

export type CodedColumns = Readonly<Record<string, Nomenclature>>;

export const BOOLEAN: Nomenclature = {
  codes: { '1': 'true', '0': 'false' },
  blanks: [],
  unknown: null,
};

export const trimmed = (column: string): string => `trim(${column})`;

const isBlank = (column: string, { blanks }: Nomenclature): string =>
  `coalesce(${trimmed(column)}, '') IN (${['', ...blanks].map(sqlString).join(', ')})`;

function known(column: string, { codes, byPrefix }: Nomenclature): string {
  const value = trimmed(column);
  const cases = Object.entries(codes)
    .map(([label, code]) =>
      byPrefix === true
        ? `WHEN starts_with(${value}, ${sqlString(label)}) THEN ${sqlString(code)}`
        : `WHEN ${value} = ${sqlString(label)} THEN ${sqlString(code)}`,
    )
    .join(' ');
  return `CASE ${cases} END`;
}

export function coded(column: string, nomenclature: Nomenclature): string {
  const fallback =
    nomenclature.unknown === null ? 'NULL' : sqlString(nomenclature.unknown);
  return `CASE WHEN ${isBlank(column, nomenclature)} THEN NULL
    ELSE coalesce(${known(column, nomenclature)}, ${fallback}) END`;
}

const unknownValues = ([column, nomenclature]: [
  string,
  Nomenclature,
]): string =>
  `SELECT ${sqlString(column)} AS column_name, ${trimmed(column)} AS value
    FROM source_rows
    WHERE NOT (${isBlank(column, nomenclature)})
      AND ${known(column, nomenclature)} IS NULL`;

export function unknownValuesQuery(
  source: string,
  rows: string,
  columns: CodedColumns,
): string {
  const unknown = Object.entries(columns).map(unknownValues);
  return `
WITH source_rows AS (${rows})
SELECT format('${source}: unknown {} value "{}" ({} rows)', column_name, value, count(*)) AS message
FROM (${unknown.join(' UNION ALL ')})
GROUP BY column_name, value
ORDER BY column_name, value`;
}
