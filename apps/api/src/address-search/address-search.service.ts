import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type {
  AddressSearchResponse,
  AddressSuggestion,
} from '@house-atlas/shared';
import { and, asc, eq, inArray, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { address, building, buildingAddress } from '../db/schema.js';

const MAX_SUGGESTIONS = 8;

const startsAWord = (term: string) =>
  sql`${address.searchText} like ${`% ${term}%`}`;

const EQUIVALENT_WORDS: Record<string, string> = {
  chemin: 'che',
  st: 'saint',
  ste: 'sainte',
};

function matchesTerm(term: string) {
  const equivalent = EQUIVALENT_WORDS[term];
  return equivalent === undefined
    ? startsAWord(term)
    : or(startsAWord(term), startsAWord(equivalent));
}

/** A leading number followed by other words is a house number: it must not match the postcode. */
function searchConditions([first, ...others]: string[]) {
  if (first === undefined) return [];
  const isHouseNumber = others.length > 0 && /^\d{1,4}$/.test(first);
  return [
    isHouseNumber
      ? sql`split_part(${address.number}, ' ', 1) = ${first}`
      : matchesTerm(first),
    ...others.map(matchesTerm),
  ];
}

function searchTerms(query: string): string[] {
  return query
    .toLowerCase()
    .replaceAll('œ', 'oe')
    .replaceAll('æ', 'ae')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\b(\d+)([a-z]+)\b/g, '$1 $2')
    .split(/[^a-z0-9]+/)
    .filter((term) => term !== '');
}

interface AddressRow {
  id: string;
  number: string | null;
  street: string;
  postcode: string | null;
  city: string;
  longitude: number;
  latitude: number;
}

function toSuggestion(
  row: AddressRow,
  rnbId: string | null,
): AddressSuggestion {
  const place = [row.postcode, row.city]
    .filter((part) => part !== null)
    .join(' ');
  const way = [row.number, row.street]
    .filter((part) => part !== null)
    .join(' ');
  return {
    id: row.id,
    label: `${way}, ${place}`,
    rnbId,
    longitude: row.longitude,
    latitude: row.latitude,
  };
}

const nearestBuilding = sql<string | null>`(
  SELECT ${buildingAddress.rnbId}
  FROM ${buildingAddress}
  JOIN ${building} ON ${building.rnbId} = ${buildingAddress.rnbId}
  WHERE ${buildingAddress.addressId} = ${address.id}
  ORDER BY ${building.geom} <-> ${address.geom}, ${buildingAddress.rnbId}
  LIMIT 1
)`;

const addressColumns = {
  id: address.id,
  number: address.number,
  street: address.street,
  postcode: address.postcode,
  city: address.city,
  longitude: sql<number>`ST_X(${address.geom})`.mapWith(Number),
  latitude: sql<number>`ST_Y(${address.geom})`.mapWith(Number),
};

const readingOrder = [
  asc(address.street),
  sql`substring(${address.number} from '^[0-9]+')::numeric`,
  asc(address.number),
  asc(address.id),
];

@Injectable()
export class AddressSearchService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /** Addresses holding a word starting with each term of the query; exact house numbers come first. */
  async search(query: string): Promise<AddressSearchResponse> {
    const terms = searchTerms(query);
    if (terms.length === 0) return { suggestions: [] };

    const suggestions = await this.db.transaction(async (transaction) => {
      const picked = await transaction
        .select(addressColumns)
        .from(address)
        .where(and(...searchConditions(terms)))
        .orderBy(
          sql`case when split_part(${address.number}, ' ', 1) in ${terms} then 0 else 1 end`,
          ...readingOrder,
        )
        .limit(MAX_SUGGESTIONS);
      if (picked.length === 0) return [];
      const buildings = await transaction
        .select({ id: address.id, rnbId: nearestBuilding })
        .from(address)
        .where(
          inArray(
            address.id,
            picked.map((row) => row.id),
          ),
        );
      const nearest = new Map(buildings.map((row) => [row.id, row.rnbId]));
      return picked.map((row) =>
        toSuggestion(row, nearest.get(row.id) ?? null),
      );
    });

    return { suggestions };
  }

  /** One address with the building it belongs to, the nearest one when several do; null when the territory does not hold it. */
  async findOne(id: string): Promise<AddressSuggestion | null> {
    const [row] = await this.db
      .select({ ...addressColumns, rnbId: nearestBuilding })
      .from(address)
      .where(eq(address.id, id));

    return row === undefined ? null : toSuggestion(row, row.rnbId);
  }

  /** Every address of a building, in reading order. */
  async ofBuilding(rnbId: string): Promise<AddressSuggestion[]> {
    const rows = await this.db
      .select({ ...addressColumns, rnbId: buildingAddress.rnbId })
      .from(address)
      .innerJoin(buildingAddress, eq(buildingAddress.addressId, address.id))
      .where(eq(buildingAddress.rnbId, rnbId))
      .orderBy(...readingOrder);

    return rows.map((row) => toSuggestion(row, row.rnbId));
  }
}
