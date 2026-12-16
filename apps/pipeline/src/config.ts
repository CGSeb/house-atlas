import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

export const REPOSITORY_ROOT = join(import.meta.dirname, '..', '..', '..');

export const DEPARTMENT = '31';

const PILOT_COMMUNES = [
  { code: '31044', name: 'Balma' },
  { code: '31411', name: 'Pechbusque' },
] as const;

const TERRITORIES = {
  pilot: {
    communes: PILOT_COMMUNES,
    extractDir: join(REPOSITORY_ROOT, 'data', 'pilot'),
  },
  toulouse: {
    communes: [
      ...PILOT_COMMUNES,
      { code: '31555', name: 'Toulouse' },
      { code: '31561', name: 'L’Union' },
      { code: '31022', name: 'Aucamville' },
      { code: '31069', name: 'Blagnac' },
      { code: '31557', name: 'Tournefeuille' },
    ],
    extractDir: join(REPOSITORY_ROOT, 'data', 'local', 'toulouse'),
  },
} as const;

const TERRITORY = z
  .enum(['pilot', 'toulouse'])
  .default('pilot')
  .parse(process.env['TERRITORY']);

export const RAW_DIR = join(REPOSITORY_ROOT, 'data', 'raw', TERRITORY);
export const EXTRACT_DIR = TERRITORIES[TERRITORY].extractDir;

export const COMMUNES: readonly { code: string; name: string }[] =
  TERRITORIES[TERRITORY].communes;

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
