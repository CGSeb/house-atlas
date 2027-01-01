import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { ban } from './ban.ts';

const HEADER =
  'id;numero;rep;nom_voie;code_postal;code_insee;nom_commune;lon;lat;cad_parcelles';

const LINES = [
  '31044_0091_00009;9;;Rue Lafayette;31130;31044;Balma;1.5;43.6;31044000AB0001',
  '31044_0091_00009;9;;Rue Lafayette;31130;31044;Balma;1.6;43.7;310044000AB0002|31044000AB0001',
  '31044_0091_00011;11;bis;Rue Lafayette;31130;31044;Balma;1.4;43.5;31044000AB0003',
  '99999_0001_00001;1;;Rue Ailleurs;99999;99999;Ailleurs;2.0;44.0;',
];

let directory = '';

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'ban-'));
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe('ban', () => {
  it('keeps one address per identifier, at its first position, with all its parcels', async () => {
    const file = join(directory, 'adresses.csv');
    writeFileSync(file, [HEADER, ...LINES].join('\n'));
    const rows = await withDuckDb(async (connection) => {
      const [address] = ban.outputs([file]);
      const reader = await connection.runAndReadAll(address?.query ?? '');
      return reader.getRowObjectsJson();
    });
    expect(rows).toEqual([
      {
        id: '31044_0091_00009',
        commune_code: '31044',
        number: '9',
        street: 'Rue Lafayette',
        postcode: '31130',
        city: 'Balma',
        lon: 1.5,
        lat: 43.6,
        parcel_ids: ['31044000AB0001', '31044000AB0002'],
      },
      {
        id: '31044_0091_00011',
        commune_code: '31044',
        number: '11 bis',
        street: 'Rue Lafayette',
        postcode: '31130',
        city: 'Balma',
        lon: 1.4,
        lat: 43.5,
        parcel_ids: ['31044000AB0003'],
      },
    ]);
  });
});
