import type { DuckDBConnection } from '@duckdb/node-api';
import { databaseUrl } from './config.ts';
import { withDuckDb } from './duckdb.ts';
import {
  MANIFEST_FILE,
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
    throw new Error(`${MANIFEST_FILE} has no table ${table}`);
  }
  if (fileHash(parquetFile(table)) !== entry.sha256) {
    throw new Error(`${parquetFile(table)} does not match its manifest`);
  }
  return entry;
}

function sourceDates(
  manifest: Manifest,
): { source: string; retrieved_on: string }[] {
  return manifest.tables.map(({ source, retrievedOn }) => ({
    source,
    retrieved_on: retrievedOn,
  }));
}

export interface QueryClient {
  query(sql: string, values?: unknown[]): Promise<unknown>;
}

export async function streamQuery(
  query: string,
  duckdb: DuckDBConnection,
  client: QueryClient,
  insert: string,
): Promise<number> {
  const result = await duckdb.stream(query);
  const buffer: Record<string, unknown>[] = [];
  let sent = 0;
  try {
    for await (const rows of result.yieldRowObjectJs()) {
      buffer.push(...rows);
      while (buffer.length >= BATCH_SIZE) {
        const batch = buffer.splice(0, BATCH_SIZE);
        await client.query(insert, [JSON.stringify(batch)]);
        sent += batch.length;
      }
    }
    if (buffer.length > 0) {
      await client.query(insert, [JSON.stringify(buffer)]);
      sent += buffer.length;
    }
  } finally {
    result.closeSync();
  }
  return sent;
}

async function loadTable(
  duckdb: DuckDBConnection,
  client: QueryClient,
  table: LoadTable,
): Promise<number> {
  return streamQuery(
    `SELECT * FROM read_parquet(${sqlString(parquetFile(table.table))})`,
    duckdb,
    client,
    insertSql(table),
  );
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
        await client.query(`TRUNCATE ${names}, "source_extract"`);
        await client.query(
          'INSERT INTO "source_extract" ("source", "retrieved_on") SELECT DISTINCT ON (source) source, retrieved_on FROM json_to_recordset($1) AS t(source text, retrieved_on date) ORDER BY source, retrieved_on DESC',
          [JSON.stringify(sourceDates(manifest))],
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
