import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { AddressSearchResponse } from '@house-atlas/shared';
import { and, asc, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { address } from '../db/schema.js';

const MAX_SUGGESTIONS = 8;

/** Same normalization as `searchTerms`, so that `allee` finds `Allée` and `l eglise` finds `l'Église`. */
const searchableText = sql`' ' || regexp_replace(
  translate(
    replace(replace(lower(concat_ws(' ', ${address.number}, ${address.street}, ${address.postcode}, ${address.city})), 'œ', 'oe'), 'æ', 'ae'),
    'àáâãäåçèéêëìíîïñòóôõöùúûüýÿ',
    'aaaaaaceeeeiiiinooooouuuuyy'
  ),
  '[^a-z0-9]+', ' ', 'g'
)`;

const EQUIVALENT_WORDS: Record<string, string> = {
  chemin: 'che',
  st: 'saint',
  ste: 'sainte',
};

const startsAWord = (term: string) =>
  sql`${searchableText} like ${`% ${term}%`}`;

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

interface AddressParts {
  number: string | null;
  street: string;
  postcode: string | null;
  city: string;
}

function addressLabel({ number, street, postcode, city }: AddressParts) {
  const place = [postcode, city].filter((part) => part !== null).join(' ');
  const way = [number, street].filter((part) => part !== null).join(' ');
  return `${way}, ${place}`;
}

@Injectable()
export class AddressSearchService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /** Addresses holding a word starting with each term of the query; exact house numbers come first. */
  async search(query: string): Promise<AddressSearchResponse> {
    const terms = searchTerms(query);
    if (terms.length === 0) return { suggestions: [] };

    const rows = await this.db
      .select({
        id: address.id,
        number: address.number,
        street: address.street,
        postcode: address.postcode,
        city: address.city,
        longitude: sql<number>`ST_X(${address.geom})`.mapWith(Number),
        latitude: sql<number>`ST_Y(${address.geom})`.mapWith(Number),
      })
      .from(address)
      .where(and(...searchConditions(terms)))
      .orderBy(
        sql`case when split_part(${address.number}, ' ', 1) in ${terms} then 0 else 1 end`,
        asc(address.street),
        sql`substring(${address.number} from '^[0-9]+')::numeric`,
        asc(address.number),
        asc(address.id),
      )
      .limit(MAX_SUGGESTIONS);

    return {
      suggestions: rows.map((row) => ({
        id: row.id,
        label: addressLabel(row),
        longitude: row.longitude,
        latitude: row.latitude,
      })),
    };
  }
}
