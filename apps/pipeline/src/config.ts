import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

export const REPOSITORY_ROOT = join(import.meta.dirname, '..', '..', '..');
export const RAW_DIR = join(REPOSITORY_ROOT, 'data', 'raw', 'pilot');
export const PILOT_DIR = join(REPOSITORY_ROOT, 'data', 'pilot');

export const DEPARTMENT = '31';

/** A suburb with every kind of data, and a small hillside village with sparse data. */
export const COMMUNES = [
  { code: '31044', name: 'Balma' },
  { code: '31411', name: 'Pechbusque' },
] as const;

export const COMMUNE_CODES: readonly string[] = COMMUNES.map(
  ({ code }) => code,
);

/** The database to load, from the environment or the root `.env`. */
export function databaseUrl(): string {
  const envFile = join(REPOSITORY_ROOT, '.env');
  if (process.env['DATABASE_URL'] === undefined && existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
  return z
    .url({ protocol: /^postgres(ql)?$/ })
    .parse(process.env['DATABASE_URL']);
}
