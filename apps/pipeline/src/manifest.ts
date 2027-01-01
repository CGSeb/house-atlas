import { createHash } from 'node:crypto';
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { EXTRACT_DIR } from './config.ts';

const HASH_BLOCK = 1024 * 1024;

const ManifestSchema = z.object({
  communes: z.array(z.object({ code: z.string(), name: z.string() })),
  tables: z.array(
    z.object({
      table: z.string(),
      source: z.string(),
      origin: z.url(),
      rows: z.number().int().nonnegative(),
      sha256: z.string().length(64),
      retrievedOn: z.iso.date(),
    }),
  ),
});

export type Manifest = z.infer<typeof ManifestSchema>;

export const MANIFEST_FILE = join(EXTRACT_DIR, 'manifest.json');

export const parquetFile = (table: string): string =>
  join(EXTRACT_DIR, `${table}.parquet`);

export function fileHash(path: string): string {
  const descriptor = openSync(path, 'r');
  try {
    const hash = createHash('sha256');
    const block = Buffer.allocUnsafe(HASH_BLOCK);
    let read = 1;
    while (read > 0) {
      read = readSync(descriptor, block, 0, HASH_BLOCK, null);
      if (read > 0) hash.update(block.subarray(0, read));
    }
    return hash.digest('hex');
  } finally {
    closeSync(descriptor);
  }
}

export function readManifest(): Manifest {
  const parsed: unknown = JSON.parse(readFileSync(MANIFEST_FILE, 'utf8'));
  return ManifestSchema.parse(parsed);
}
