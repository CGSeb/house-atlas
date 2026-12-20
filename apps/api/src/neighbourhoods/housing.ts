import type { Neighbourhood } from '@house-atlas/shared';
import { sql, inArray, type SQLWrapper } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { housingCensus as h } from '../db/schema.js';

const rounded = (column: SQLWrapper) =>
  sql`round(sum(${column}))`.mapWith(Number);

const totals = {
  dwellings: rounded(h.dwellings),
  mainResidences: rounded(h.mainResidences),
  secondaryResidences: rounded(h.secondaryResidences),
  vacantDwellings: rounded(h.vacantDwellings),
  houses: rounded(h.houses),
  apartments: rounded(h.apartments),
  otherDwellings: rounded(h.otherDwellings),
  owners: rounded(h.owners),
  unfurnishedPrivateTenants: rounded(h.unfurnishedPrivateTenants),
  socialTenants: rounded(h.socialTenants),
  furnishedTenants: rounded(h.furnishedTenants),
  freeOccupants: rounded(h.freeOccupants),
  rooms1: rounded(h.rooms1),
  rooms2: rounded(h.rooms2),
  rooms3: rounded(h.rooms3),
  rooms4: rounded(h.rooms4),
  rooms5OrMore: rounded(h.rooms5OrMore),
  builtBefore1919: rounded(h.builtBefore1919),
  built1919To1945: rounded(h.built1919To1945),
  built1946To1970: rounded(h.built1946To1970),
  built1971To1990: rounded(h.built1971To1990),
  built1991To2005: rounded(h.built1991To2005),
  built2006To2020: rounded(h.built2006To2020),
};

export async function housingIn(
  db: NodePgDatabase,
  codes: string[],
  area: 'commune' | 'neighbourhood',
): Promise<Neighbourhood['housing']> {
  const [row] = await db
    .select({
      ...totals,
      coverage: sql`count(*)`.mapWith(Number),
      sufficient: sql<boolean>`sum(${h.mainResidences}) >= 30`,
      reliable: sql<boolean>`bool_and(${h.qualityLabel} in ('1','4','5'))`,
    })
    .from(h)
    .where(inArray(h.irisCode, codes));
  if (!row || row.coverage !== codes.length) return { status: 'missing' };
  if (!row.sufficient) return { status: 'insufficient' };
  return {
    status: 'available',
    reliable: area === 'commune' || row.reliable,
    dwellings: row.dwellings,
    mainResidences: row.mainResidences,
    uses: {
      main: row.mainResidences,
      secondary: row.secondaryResidences,
      vacant: row.vacantDwellings,
    },
    types: {
      houses: row.houses,
      apartments: row.apartments,
      others: row.otherDwellings,
    },
    occupancies: {
      owners: row.owners,
      unfurnishedPrivateTenants: row.unfurnishedPrivateTenants,
      socialTenants: row.socialTenants,
      furnishedTenants: row.furnishedTenants,
      freeOccupants: row.freeOccupants,
    },
    rooms: {
      one: row.rooms1,
      two: row.rooms2,
      three: row.rooms3,
      four: row.rooms4,
      fiveOrMore: row.rooms5OrMore,
    },
    constructionPeriods: [
      { from: null, to: 1918, count: row.builtBefore1919 },
      { from: 1919, to: 1945, count: row.built1919To1945 },
      { from: 1946, to: 1970, count: row.built1946To1970 },
      { from: 1971, to: 1990, count: row.built1971To1990 },
      { from: 1991, to: 2005, count: row.built1991To2005 },
      { from: 2006, to: 2020, count: row.built2006To2020 },
    ],
  };
}
