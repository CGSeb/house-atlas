import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { withDuckDb } from '../duckdb.ts';
import { sqlString } from '../sql.ts';
import { DETAILS_SELECT, DETAIL_COLUMNS } from './dpe-details.ts';

type Line = Readonly<Record<string, string>>;

const rowsOf = (lines: readonly Line[]): string =>
  lines
    .map(
      (line) =>
        `SELECT ${Object.keys(DETAIL_COLUMNS)
          .map((column) => {
            const text = line[column];
            return `${text === undefined ? 'NULL' : sqlString(text)}::VARCHAR AS ${column}`;
          })
          .join(', ')}, false AS is_new`,
    )
    .join(' UNION ALL ');

const finalEnergies = (lines: readonly Line[]): Promise<(number | null)[]> =>
  withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT ${DETAILS_SELECT} FROM (${rowsOf(lines)})`,
    );
    return z
      .object({ final_energy: z.number().nullable() })
      .array()
      .parse(reader.getRowObjectsJS())
      .map(({ final_energy }) => final_energy);
  });

describe('DPE final energy', () => {
  it('keeps the final energy of the five uses as it is', async () => {
    await expect(
      finalEnergies([
        { conso_5_usages_par_m2_ep: '187.4', conso_5_usages_ef: '5821.27' },
      ]),
    ).resolves.toEqual([5821.27]);
  });

  it('empties a final energy absent, unreadable, negative or zero', async () => {
    await expect(
      finalEnergies(
        ['', 'n/a', '-120', '0'].map((energy) => ({
          conso_5_usages_par_m2_ep: '150',
          conso_5_usages_ef: energy,
        })),
      ),
    ).resolves.toEqual([null, null, null, null]);
    await expect(
      finalEnergies([{ conso_5_usages_par_m2_ep: '150' }]),
    ).resolves.toEqual([null]);
  });

  it('empties the final energy when the primary energy is empty', async () => {
    await expect(
      finalEnergies(
        ['', '0', '2000.1'].map((primary) => ({
          conso_5_usages_par_m2_ep: primary,
          conso_5_usages_ef: '4000',
        })),
      ),
    ).resolves.toEqual([null, null, null]);
  });
});
