import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { gaspar } from './gaspar.ts';

const HEADER =
  'CODE INSEE COMMUNE;CODE PROCEDURE;LIBELLE PROCEDURE;LIBELLE RISQUE 2;LIBELLE ETAT;APPROBATION';

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${[HEADER, ...lines].join('\n')}\n`);
  return file;
}

async function preventionPlans(lines: readonly string[]) {
  directory = mkdtempSync(join(tmpdir(), 'gaspar-'));
  const pprn = csv('pprn.csv', lines);
  const empty = csv('empty.csv', []);
  const output = gaspar
    .outputs([empty, pprn, empty, empty, empty])
    .find(({ table }) => table === 'prevention_plan');
  if (output === undefined) throw new Error('No prevention_plan output');
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT procedure_code, state FROM (${output.query})`,
    );
    return reader.getRowObjectsJson();
  });
}

describe('gaspar prevention plans', () => {
  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('keeps a plan in force while its revision is prescribed', async () => {
    const plans = await preventionPlans([
      '31044;P1;PPR Hers;Inondation;Prescrit;',
      '31044;P1;PPR Hers;Inondation;Opposable;2007-11-09',
      '31044;P1;PPR Hers;Inondation;Prescrit;',
      '31044;P2;PPR Argiles;Mouvement de terrain;Prescrit;',
    ]);

    expect(plans).toEqual([
      { procedure_code: 'P1', state: 'Opposable' },
      { procedure_code: 'P2', state: 'Prescrit' },
    ]);
  });
});
