import { bigint, jsonb, pgTable, smallint } from 'drizzle-orm/pg-core';

export const territoryVersion = pgTable('territory_version', {
  id: smallint().primaryKey().default(1),
  version: bigint({ mode: 'number' }).notNull(),
});

export const territoryCache = pgTable('territory_cache', {
  id: smallint().primaryKey().default(1),
  payload: jsonb().notNull(),
  version: bigint({ mode: 'number' }).notNull(),
});
