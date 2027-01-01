import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { REPOSITORY_ROOT, databaseUrl } from '../src/config.ts';
import { load } from '../src/load.ts';
import { readManifest } from '../src/manifest.ts';
import { withPostgres } from '../src/postgres.ts';
import { validate } from '../src/validate.ts';

const name = `house_atlas_test_${Date.now()}_${randomBytes(4).toString('hex')}`;
const server = databaseUrl();
const url = new URL(server);
url.pathname = `/${name}`;
const testUrl = url.toString();

const count = (client: pg.Client, sql: string): Promise<pg.QueryResult> =>
  client.query(sql);

describe('pilot territory (e2e, real PostGIS)', () => {
  beforeAll(async () => {
    await withPostgres(server, (client) =>
      count(client, `CREATE DATABASE "${name}"`),
    );
    const migration = spawnSync(
      'pnpm',
      ['--filter', '@house-atlas/api', 'db:migrate'],
      {
        cwd: REPOSITORY_ROOT,
        env: { ...process.env, DATABASE_URL: testUrl },
        encoding: 'utf8',
      },
    );
    if (migration.status !== 0) {
      throw new Error(`${migration.stdout}${migration.stderr}`);
    }
  });

  afterAll(async () => {
    await withPostgres(server, (client) =>
      count(client, `DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`),
    );
  });

  it('loads every frozen table, twice with the same result', async () => {
    const expected = Object.fromEntries(
      readManifest().tables.map(({ table, rows }) => [table, rows]),
    );
    await expect(load(testUrl)).resolves.toEqual(expected);
    await expect(load(testUrl)).resolves.toEqual(expected);
  });

  it('passes every join and geometry check', async () => {
    const report = await validate(testUrl);
    expect(report.checks.filter(({ passed }) => !passed)).toEqual([]);
    expect(report.passed).toBe(true);
  });

  it('publishes buildings with their energy label for the map', async () => {
    await withPostgres(testUrl, async (client) => {
      const labelled = await count(
        client,
        'SELECT 1 FROM building_map WHERE energy_label IS NOT NULL LIMIT 1',
      );
      expect(labelled.rowCount).toBe(1);
    });
  });

  it('records when each source was retrieved, once', async () => {
    await withPostgres(testUrl, async (client) => {
      const extract = await count(
        client,
        "SELECT source, to_char(retrieved_on, 'YYYY-MM-DD') AS retrieved_on FROM source_extract ORDER BY source",
      );
      const expected = new Map(
        readManifest().tables.map(({ source, retrievedOn }) => [
          source,
          retrievedOn,
        ]),
      );
      expect(extract.rows).toEqual(
        [...expected]
          .toSorted(([a], [b]) => a.localeCompare(b))
          .map(([source, retrieved_on]) => ({ source, retrieved_on })),
      );
    });
  });

  it('rolls the whole replacement back when a write fails late', async () => {
    const manifest = readManifest();
    const census = manifest.tables.find(
      ({ table }) => table === 'housing_census',
    );
    const censusRows = () =>
      withPostgres(testUrl, async (client) => {
        const result = await client.query<{ rows: number }>(
          'SELECT count(*)::int AS rows FROM housing_census',
        );
        return result.rows[0];
      });
    await withPostgres(testUrl, async (client) => {
      await count(
        client,
        'DELETE FROM housing_census WHERE ctid = (SELECT ctid FROM housing_census LIMIT 1)',
      );
      await count(
        client,
        'ALTER TABLE address ADD CONSTRAINT late_failure CHECK (false) NOT VALID',
      );
    });
    try {
      await expect(load(testUrl)).rejects.toThrow('late_failure');
      await expect(censusRows()).resolves.toEqual({
        rows: (census?.rows ?? 0) - 1,
      });
    } finally {
      await withPostgres(testUrl, async (client) => {
        await count(client, 'ALTER TABLE address DROP CONSTRAINT late_failure');
      });
    }
    const expected = Object.fromEntries(
      manifest.tables.map(({ table, rows }) => [table, rows]),
    );
    await expect(load(testUrl)).resolves.toEqual(expected);
    await expect(censusRows()).resolves.toEqual({ rows: census?.rows });
  });

  it('stores corrected parcel identifiers and no sale address', async () => {
    await withPostgres(testUrl, async (client) => {
      const malformed = await count(
        client,
        'SELECT 1 FROM (SELECT unnest(parcel_ids) AS id FROM address) a WHERE length(id) <> 14',
      );
      expect(malformed.rowCount).toBe(0);
      const columns = await count(
        client,
        "SELECT column_name FROM information_schema.columns WHERE table_name = 'property_sale' AND column_name LIKE '%street%'",
      );
      expect(columns.rowCount).toBe(0);
    });
  });
});
