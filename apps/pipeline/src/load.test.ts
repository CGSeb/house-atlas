import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { withDuckDb } from './duckdb.ts';
import { frozenTable, streamQuery } from './load.ts';

describe('frozenTable', () => {
  it('refuses a table missing from the manifest', () => {
    const manifest = { communes: [], tables: [] };
    expect(() => frozenTable(manifest, 'address')).toThrow('no table address');
  });
});

const Batch = z.array(z.record(z.string(), z.unknown()));

function collectingClient(failAfter?: number) {
  const batches: Record<string, unknown>[][] = [];
  const query = vi.fn<(sql: string, values?: unknown[]) => Promise<unknown>>(
    async (sql, values) => {
      if (sql.startsWith('INSERT')) {
        if (failAfter !== undefined && batches.length >= failAfter) {
          throw new Error('late write failure');
        }
        batches.push(Batch.parse(JSON.parse(String(values?.[0]))));
      }
      return { rows: [], rowCount: 0 };
    },
  );
  return { query, batches };
}

async function writeParquet(directory: string, rows: number): Promise<string> {
  const path = join(directory, 'rows.parquet');
  await withDuckDb((duckdb) =>
    duckdb.run(
      `COPY (SELECT CAST(range AS INTEGER) AS id FROM range(${rows})) TO '${path}' (FORMAT PARQUET)`,
    ),
  );
  return path;
}

const INSERT =
  'INSERT INTO target SELECT id FROM json_to_recordset($1::json) AS r(id integer)';

describe('streamQuery', () => {
  const directory = mkdtempSync(join(tmpdir(), 'house-atlas-load-'));
  afterAll(() => rmSync(directory, { recursive: true, force: true }));

  it.each([
    [0, []],
    [1, [1]],
    [499, [499]],
    [500, [500]],
    [501, [500, 1]],
    [1234, [500, 500, 234]],
    [5000, Array<number>(10).fill(500)],
  ])('sends %i rows as batches of at most 500', async (rows, sizes) => {
    const path = await writeParquet(directory, rows);
    const client = collectingClient();
    const sent = await withDuckDb((duckdb) =>
      streamQuery(
        `SELECT * FROM read_parquet('${path}')`,
        duckdb,
        client,
        INSERT,
      ),
    );
    expect(sent).toBe(rows);
    expect(client.batches.map((batch) => batch.length)).toEqual(sizes);
    const ids = client.batches
      .flat()
      .map((row) => Number(row['id']))
      .toSorted((a, b) => a - b);
    expect(ids).toEqual([...Array(rows).keys()]);
  });

  it('propagates a write failure after some batches', async () => {
    const path = await writeParquet(directory, 1234);
    const client = collectingClient(2);
    await expect(
      withDuckDb((duckdb) =>
        streamQuery(
          `SELECT * FROM read_parquet('${path}')`,
          duckdb,
          client,
          INSERT,
        ),
      ),
    ).rejects.toThrow('late write failure');
    expect(client.batches).toHaveLength(2);
  });

  it('sends the same batches on a second load', async () => {
    const path = await writeParquet(directory, 501);
    const first = collectingClient();
    const second = collectingClient();
    await withDuckDb((duckdb) =>
      streamQuery(
        `SELECT * FROM read_parquet('${path}')`,
        duckdb,
        first,
        INSERT,
      ),
    );
    await withDuckDb((duckdb) =>
      streamQuery(
        `SELECT * FROM read_parquet('${path}')`,
        duckdb,
        second,
        INSERT,
      ),
    );
    expect(second.batches).toEqual(first.batches);
  });
});
