import type pg from 'pg';
import type { DuckDBConnection } from '@duckdb/node-api';
import { databaseUrl } from './config.ts';
import { withDuckDb } from './duckdb.ts';
import {
  type Manifest,
  fileHash,
  parquetFile,
  readManifest,
} from './manifest.ts';
import { withPostgres } from './postgres.ts';
import { sqlString } from './sql.ts';
import { type LoadTable, TABLES, insertSql } from './tables.ts';

const BATCH_SIZE = 500;

/** Refuses an extract that does not match its manifest. */
export function frozenTable(
  manifest: Manifest,
  table: string,
): Manifest['tables'][number] {
  const entry = manifest.tables.find((candidate) => candidate.table === table);
  if (entry === undefined) {
    throw new Error(`data/pilot/manifest.json has no table ${table}`);
  }
  if (fileHash(parquetFile(table)) !== entry.sha256) {
    throw new Error(`data/pilot/${table}.parquet does not match its manifest`);
  }
  return entry;
}

async function loadTable(
  duckdb: DuckDBConnection,
  client: pg.Client,
  table: LoadTable,
): Promise<number> {
  const reader = await duckdb.runAndReadAll(
    `SELECT * FROM read_parquet(${sqlString(parquetFile(table.table))})`,
  );
  const rows = reader.getRowObjectsJS();
  const sql = insertSql(table);
  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    const batch = rows.slice(start, start + BATCH_SIZE);
    await client.query(sql, [JSON.stringify(batch)]);
  }
  return rows.length;
}

/** Replaces the territory tables with the frozen extract, in one transaction. */
export async function load(
  url = databaseUrl(),
): Promise<Record<string, number>> {
  const manifest = readManifest();
  const expected = TABLES.map(({ table }) => frozenTable(manifest, table));
  const names = TABLES.map(({ table }) => `"${table}"`).join(', ');
  return withDuckDb((duckdb) =>
    withPostgres(url, async (client) => {
      const loaded: Record<string, number> = {};
      await client.query('BEGIN');
      try {
        await client.query(`TRUNCATE ${names}, "data_extract"`);
        await client.query(
          'INSERT INTO "data_extract" ("retrieved_on") VALUES ($1)',
          [manifest.retrievedOn],
        );
        for (const [index, table] of TABLES.entries()) {
          const rows = await loadTable(duckdb, client, table);
          if (rows !== expected[index]?.rows) {
            throw new Error(`${table.table}: unexpected row count ${rows}`);
          }
          loaded[table.table] = rows;
        }
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
      return loaded;
    }),
  );
}
