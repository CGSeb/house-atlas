import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { EXTRACT_DIR } from './config.ts';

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
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

export function readManifest(): Manifest {
  const parsed: unknown = JSON.parse(readFileSync(MANIFEST_FILE, 'utf8'));
  return ManifestSchema.parse(parsed);
}
