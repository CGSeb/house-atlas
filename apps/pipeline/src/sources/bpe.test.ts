import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { sqlString } from '../sql.ts';
import { bpe } from './bpe.ts';

const BALMA = { lon: 1.49534, lat: 43.61425 };

const equipment = [
  ['D307', 'PHARMACIE DUPONT'],
  ['B207', 'BOULANGERIE MARTIN'],
  ['E107', 'GARE DE MONTRABE'],
  ['Z999', 'PISCINE'],
]
  .map(
    ([type = '', name = '']) =>
      `(${sqlString(type)}, ${sqlString(name)}, ${BALMA.lon}, ${BALMA.lat})`,
  )
  .join(', ');

let directory = '';

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'bpe-'));
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe('bpe', () => {
  it('keeps the services the sheet shows and names only the train stations', async () => {
    const file = join(directory, 'BPE25.parquet');
    const rows = await withDuckDb(async (connection) => {
      await connection.run(
        `COPY (SELECT * FROM (VALUES ${equipment}) AS t(TYPEQU, NOMRS, LONGITUDE, LATITUDE)) TO ${sqlString(file)} (FORMAT parquet)`,
      );
      const [amenity] = bpe.outputs([file]);
      const reader = await connection.runAndReadAll(amenity?.query ?? '');
      return reader.getRowObjectsJS();
    });

    expect(rows.map(({ service, name }) => [service, name])).toEqual([
      ['bakery', null],
      ['pharmacy', null],
      ['trainStation', 'Gare De Montrabe'],
    ]);
  });
});
