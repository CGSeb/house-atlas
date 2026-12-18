import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { warningMessages } from '../extract.ts';
import { bdnb } from './bdnb.ts';

const HEADER =
  'code_grand_iris;code_departement_insee;intensite_icu;vulnerabilite_population;adaptation_albedo;adaptation_vegetalisation;adaptation_albedo_et_vegetalisation;cout_investissement_albedo;cout_investissement_vegetalisation;cout_investissement_albedo_et_vegetalisation;cout_benefice_albedo;cout_benefice_vegetalisation;cout_benefice_albedo_vegetalisation';

let directory = '';

const line = (code: string, intensity: string): string =>
  `${code};"01";${intensity};14;0.45;0.52;0.97;17.0415;24.257;41.2985;0.0437;0.0231;0.0571`;

async function extracted(lines: readonly string[]) {
  const file = join(directory, 'grand_iris_icu_sat4bdnb.csv');
  writeFileSync(file, `${[HEADER, ...lines].join('\n')}\n`);
  const files = [
    ...Array.from({ length: 11 }, (_, index) => `unused-${index}.csv`),
    file,
  ];
  const output = bdnb
    .outputs(files)
    .find(({ table }) => table === 'heat_island');
  if (output?.warnings === undefined) {
    throw new Error('No heat_island');
  }
  const { query, warnings } = output;
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(query);
    return {
      columns: reader.columnNames(),
      rows: reader.getRowObjectsJson(),
      warnings: await warningMessages(connection, warnings),
    };
  });
}

describe('bdnb heat island', () => {
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'bdnb-heat-island-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('keeps every studied area of France, outside the territory and in Corsica included', async () => {
    const { columns, rows, warnings } = await extracted([
      line('"0100401"', '5.64'),
      line('"3155501"', '7.45'),
      line('"2A00401"', '6.35'),
      line('"2B03301"', '10.06'),
      line('"9710101"', '8'),
    ]);

    expect(columns).toEqual(['area_code', 'intensity']);
    expect(rows).toEqual([
      { area_code: '0100401', intensity: 5.64 },
      { area_code: '2A00401', intensity: 6.35 },
      { area_code: '2B03301', intensity: 10.06 },
      { area_code: '3155501', intensity: 7.45 },
      { area_code: '9710101', intensity: 8 },
    ]);
    expect(warnings).toEqual([]);
  });

  it('keeps the bounds of 0 and 15 °C', async () => {
    const { rows } = await extracted([
      line('"0100401"', '0'),
      line('"0100402"', '15'),
      line('"0100403"', '15.0'),
    ]);

    expect(rows).toEqual([
      { area_code: '0100401', intensity: 0 },
      { area_code: '0100402', intensity: 15 },
      { area_code: '0100403', intensity: 15 },
    ]);
  });

  it('drops an unusable row and reports each one on its own line, sorted', async () => {
    const { rows, warnings } = await extracted([
      line('"0100401"', '6.79'),
      line('"0100402"', ''),
      line('"0100403"', 'chaud'),
      line('"0100404"', '-0.1'),
      line('"0100405"', '15.01'),
      line('"0100406"', 'nan'),
      line('"010040"', '6.5'),
      line('"01004011"', '6.5'),
      line('"3A00401"', '6.5'),
      line('""', '6.5'),
      line('"0100407"', '15.01'),
    ]);

    expect(rows).toEqual([{ area_code: '0100401', intensity: 6.79 }]);
    expect(warnings).toEqual([
      'bdnb: unusable heat island row "" "6.5"',
      'bdnb: unusable heat island row "010040" "6.5"',
      'bdnb: unusable heat island row "01004011" "6.5"',
      'bdnb: unusable heat island row "0100402" ""',
      'bdnb: unusable heat island row "0100403" "chaud"',
      'bdnb: unusable heat island row "0100404" "-0.1"',
      'bdnb: unusable heat island row "0100405" "15.01"',
      'bdnb: unusable heat island row "0100406" "nan"',
      'bdnb: unusable heat island row "0100407" "15.01"',
      'bdnb: unusable heat island row "3A00401" "6.5"',
    ]);
  });
});
