import type { Commune, Neighbourhood } from '@house-atlas/shared';
import { eq, inArray } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { livingStandard } from '../db/schema.js';

const FRANCE_MEDIAN = 23080;

interface Figures {
  median: number | null;
  middleHalf: { from: number; to: number } | null;
}

interface Row {
  firstQuartile: number | null;
  median: number | null;
  thirdQuartile: number | null;
}

function figuresOf(row: Row | undefined): Figures {
  const median = row?.median ?? null;
  if (median === null) return { median: null, middleHalf: null };
  const from = row?.firstQuartile ?? null;
  const to = row?.thirdQuartile ?? null;
  return {
    median,
    middleHalf: from === null || to === null ? null : { from, to },
  };
}

export async function zoneLivingStandard(
  db: NodePgDatabase,
  code: string,
  communeCode: string,
  wholeCommune: boolean,
): Promise<Neighbourhood['livingStandard']> {
  const rows = await db
    .select({
      areaCode: livingStandard.areaCode,
      firstQuartile: livingStandard.firstQuartile,
      median: livingStandard.median,
      thirdQuartile: livingStandard.thirdQuartile,
    })
    .from(livingStandard)
    .where(
      wholeCommune
        ? eq(livingStandard.areaCode, code)
        : inArray(livingStandard.areaCode, [code, communeCode]),
    );
  const byCode = new Map(rows.map((row) => [row.areaCode, row]));
  return {
    ...figuresOf(byCode.get(code)),
    communeMedian: wholeCommune
      ? null
      : (byCode.get(communeCode)?.median ?? null),
    franceMedian: FRANCE_MEDIAN,
  };
}

export async function communeLivingStandard(
  db: NodePgDatabase,
  code: string,
): Promise<Commune['livingStandard']> {
  const [row] = await db
    .select({
      firstQuartile: livingStandard.firstQuartile,
      median: livingStandard.median,
      thirdQuartile: livingStandard.thirdQuartile,
    })
    .from(livingStandard)
    .where(eq(livingStandard.areaCode, code))
    .limit(1);
  return { ...figuresOf(row), franceMedian: FRANCE_MEDIAN };
}
