import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DuckDBConnection } from '@duckdb/node-api';
import { COMMUNES, PILOT_DIR, RAW_DIR } from './config.ts';
import { withDuckDb } from './duckdb.ts';
import {
  MANIFEST_FILE,
  type Manifest,
  fileHash,
  parquetFile,
} from './manifest.ts';
import { sqlString } from './sql.ts';
import { ban } from './sources/ban.ts';
import { dpe } from './sources/dpe.ts';
import { dvf } from './sources/dvf.ts';
import { iris } from './sources/iris.ts';
import { parcels } from './sources/parcels.ts';
import { rnb } from './sources/rnb.ts';
import type { Source } from './sources/source.ts';

const SOURCES: readonly Source[] = [iris, ban, parcels, rnb, dpe, dvf];

async function extractSource(
  connection: DuckDBConnection,
  source: Source,
): Promise<Manifest['tables']> {
  const directory = join(RAW_DIR, source.id);
  mkdirSync(directory, { recursive: true });
  const files = await source.download(directory);
  const tables: Manifest['tables'] = [];
  for (const { table, query } of source.outputs(files)) {
    const path = parquetFile(table);
    const result = await connection.run(
      `COPY (${query}) TO ${sqlString(path)} (FORMAT parquet, COMPRESSION zstd)`,
    );
    tables.push({
      table,
      source: source.id,
      origin: source.origin,
      rows: Number(result.rowsChanged),
      sha256: fileHash(path),
    });
  }
  return tables;
}

/** Downloads the sources and freezes the pilot territory in `data/pilot`. */
export async function extract(): Promise<Manifest> {
  mkdirSync(PILOT_DIR, { recursive: true });
  const tables = await withDuckDb(async (connection) => {
    const extracted: Manifest['tables'] = [];
    for (const source of SOURCES) {
      extracted.push(...(await extractSource(connection, source)));
    }
    return extracted;
  });
  const manifest: Manifest = {
    retrievedOn: new Date().toISOString().slice(0, 10),
    communes: COMMUNES.map(({ code, name }) => ({ code, name })),
    tables,
  };
  writeFileSync(MANIFEST_FILE, `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}
