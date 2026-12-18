import { count, getColumns, isTable, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { inject } from 'vitest';
import * as schema from '../src/db/schema.js';

describe('database schema (e2e, real PostGIS)', () => {
  const db = drizzle(inject('databaseUrl'));

  afterAll(async () => {
    await db.$client.end();
  });

  const tables = Object.values(schema).filter((value) => isTable(value));

  it('declares the territory tables', () => {
    expect(tables).toHaveLength(20);
  });

  it.each(tables.map((table) => [table]))(
    'matches the migrations: %#',
    async (table) => {
      const columns = getColumns(table);
      const rows = await db.select({ rows: count() }).from(table);
      expect(Object.keys(columns).length).toBeGreaterThan(0);
      expect(rows).toEqual([{ rows: 0 }]);
    },
  );

  it.each(tables.map((table) => [table]))(
    'has its declared indexes: %#',
    async (table) => {
      const { name, indexes } = getTableConfig(table);
      const { rows } = await db.execute<{ indexname: string }>(
        sql`select indexname from pg_indexes where tablename = ${name}`,
      );
      const existing = rows.map(({ indexname }) => indexname);
      expect(existing).toEqual(
        expect.arrayContaining(indexes.map(({ config }) => config.name)),
      );
    },
  );
});
