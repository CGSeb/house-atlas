import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DuckDBConnection } from '@duckdb/node-api';
import { z } from 'zod';
import { COMMUNES, EXTRACT_DIR, RAW_DIR } from './config.ts';
import { withDuckDb } from './duckdb.ts';
import {
  MANIFEST_FILE,
  type Manifest,
  fileHash,
  parquetFile,
  readManifest,
} from './manifest.ts';
import { sqlString } from './sql.ts';
import { arcep } from './sources/arcep.ts';
import { ban } from './sources/ban.ts';
import { bdnb } from './sources/bdnb.ts';
import { bpe } from './sources/bpe.ts';
import { census } from './sources/census.ts';
import { dpe } from './sources/dpe.ts';
import { dvf } from './sources/dvf.ts';
import { clay } from './sources/clay.ts';
import { noise } from './sources/noise.ts';
import { gaspar } from './sources/gaspar.ts';
import { hazardZoning } from './sources/hazard-zoning.ts';
import { education } from './sources/education.ts';
import { filosofi } from './sources/filosofi.ts';
import { iris } from './sources/iris.ts';
import { parcels } from './sources/parcels.ts';
import { rentMap } from './sources/rent-map.ts';
import { rnb } from './sources/rnb.ts';
import { rnic } from './sources/rnic.ts';
import type { Source } from './sources/source.ts';
import { tisseo } from './sources/tisseo.ts';

const SOURCES: readonly Source[] = [
  iris,
  ban,
  parcels,
  rnb,
  bdnb,
  rnic,
  dpe,
  dvf,
  clay,
  hazardZoning,
  gaspar,
  noise,
  bpe,
  education,
  tisseo,
  rentMap,
  arcep,
  census,
  filosofi,
];

const WarningSchema = z.object({ message: z.string() });

export async function warningMessages(
  connection: DuckDBConnection,
  query: string,
): Promise<string[]> {
  const reader = await connection.runAndReadAll(query);
  return WarningSchema.array()
    .parse(reader.getRowObjectsJS())
    .map(({ message }) => message);
}

async function extractSource(
  connection: DuckDBConnection,
  source: Source,
  retrievedOn: string,
): Promise<Manifest['tables']> {
  const directory = join(RAW_DIR, source.id);
  mkdirSync(directory, { recursive: true });
  const files = await source.download(directory);
  for (const extension of source.extensions ?? []) {
    await connection.run(`INSTALL ${extension}; LOAD ${extension};`);
  }
  const tables: Manifest['tables'] = [];
  for (const { table, query, warnings } of source.outputs(files)) {
    const path = parquetFile(table);
    const result = await connection.run(
      `COPY (${query}) TO ${sqlString(path)} (FORMAT parquet, COMPRESSION zstd)`,
    );
    if (warnings !== undefined) {
      for (const message of await warningMessages(connection, warnings)) {
        process.stderr.write(`${message}\n`);
      }
    }
    tables.push({
      table,
      source: source.id,
      origin: source.origin,
      rows: Number(result.rowsChanged),
      sha256: fileHash(path),
      retrievedOn,
    });
  }
  return tables;
}

export function selectSources(ids: readonly string[]): readonly Source[] {
  if (ids.length === 0) return SOURCES;
  const known = new Set(SOURCES.map(({ id }) => id));
  const unknown = ids.filter((id) => !known.has(id));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown source ${unknown.join(', ')}: use ${[...known].join(', ')}`,
    );
  }
  return SOURCES.filter(({ id }) => ids.includes(id));
}

export function mergeTables(
  kept: Manifest['tables'],
  extracted: Manifest['tables'],
): Manifest['tables'] {
  const replaced = new Set(extracted.map(({ source }) => source));
  return [
    ...kept.filter(({ source }) => !replaced.has(source)),
    ...extracted,
  ].toSorted((a, b) => a.table.localeCompare(b.table));
}

export async function extract(ids: readonly string[] = []): Promise<Manifest> {
  const sources = selectSources(ids);
  mkdirSync(EXTRACT_DIR, { recursive: true });
  const retrievedOn = new Date().toISOString().slice(0, 10);
  const extracted = await withDuckDb(async (connection) => {
    const tables: Manifest['tables'] = [];
    for (const source of sources) {
      tables.push(...(await extractSource(connection, source, retrievedOn)));
    }
    return tables;
  });
  const kept =
    ids.length > 0 && existsSync(MANIFEST_FILE) ? readManifest().tables : [];
  const manifest: Manifest = {
    communes: COMMUNES.map(({ code, name }) => ({ code, name })),
    tables: mergeTables(kept, extracted),
  };
  writeFileSync(MANIFEST_FILE, `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}
