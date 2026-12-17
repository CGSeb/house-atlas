import { describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { warningMessages } from '../extract.ts';
import { sqlString } from '../sql.ts';
import { renewableSelect, renewableWarnings } from './bdnb-renewable.ts';

const COLUMNS = [
  'batenr_favorabilite_solaire_thermique',
  'batenr_favorabilite_geothermie_sonde',
  'batenr_eligibilite_gmi_sonde_200',
  'batenr_favorabilite_geothermie_nappe',
  'batenr_eligibilite_gmi_nappe_200',
  'batenr_potentiel_geothermique_nappe',
  'batenr_potentiel_implantation_puits_nappe',
] as const;

type Line = Partial<Record<(typeof COLUMNS)[number], string | null>>;

const value = (text: string | null | undefined): string =>
  text === null || text === undefined ? 'NULL' : sqlString(text);

const rowsOf = (lines: readonly Line[]): string =>
  lines
    .map(
      (line, index) =>
        `SELECT ${index} AS position, ${COLUMNS.map((column) => `${value(line[column])}::VARCHAR AS ${column}`).join(', ')}`,
    )
    .join(' UNION ALL ');

const stored = (lines: readonly Line[]): Promise<Record<string, unknown>[]> =>
  withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT ${renewableSelect('o')} FROM (${rowsOf(lines)}) o ORDER BY position`,
    );
    return reader.getRowObjectsJS();
  });

const columnOf = async (
  column: (typeof COLUMNS)[number],
  storedColumn: string,
  values: readonly (string | null)[],
): Promise<unknown[]> =>
  (await stored(values.map((text) => ({ [column]: text })))).map(
    (row) => row[storedColumn],
  );

describe('BDNB renewable potential', () => {
  it.each([
    ['batenr_favorabilite_solaire_thermique', 'solar_thermal_favourable'],
    ['batenr_favorabilite_geothermie_sonde', 'probe_geothermal_favourable'],
    ['batenr_favorabilite_geothermie_nappe', 'aquifer_geothermal_favourable'],
    ['batenr_potentiel_implantation_puits_nappe', 'aquifer_well_space'],
  ] as const)(
    'reads %s 1 as true, 0 as false and empty as null',
    async (column, storedColumn) => {
      await expect(
        columnOf(column, storedColumn, ['1', '0', '', null, ' 1 ']),
      ).resolves.toEqual([true, false, null, null, true]);
    },
  );

  it.each([
    ['batenr_eligibilite_gmi_sonde_200', 'probe_minor_geothermal'],
    ['batenr_eligibilite_gmi_nappe_200', 'aquifer_minor_geothermal'],
  ] as const)(
    'reads each minor geothermal eligibility of %s',
    async (column, storedColumn) => {
      await expect(
        columnOf(column, storedColumn, [
          'éligible',
          'éligible avec avis expert',
          'non éligible',
          '',
          null,
        ]),
      ).resolves.toEqual([
        'eligible',
        'expertOpinion',
        'ineligible',
        null,
        null,
      ]);
    },
  );

  it('reads each aquifer potential', async () => {
    await expect(
      columnOf(
        'batenr_potentiel_geothermique_nappe',
        'aquifer_geothermal_potential',
        [
          'très fort',
          'fort',
          'moyen',
          'faible',
          'très faible',
          'absence de potentiel',
          'aléatoire',
          'non connu précisément',
          'zones non étudiées',
          '',
          null,
        ],
      ),
    ).resolves.toEqual([
      'veryHigh',
      'high',
      'medium',
      'low',
      'veryLow',
      'none',
      'random',
      'unknown',
      'unstudied',
      null,
      null,
    ]);
  });

  it('stores an unknown value as null and reports it once per value', async () => {
    const lines: Line[] = [
      { batenr_favorabilite_solaire_thermique: 'true' },
      { batenr_favorabilite_solaire_thermique: 'true' },
      { batenr_eligibilite_gmi_sonde_200: 'Éligible' },
      { batenr_potentiel_geothermique_nappe: 'fort ' },
    ];

    expect(await stored(lines)).toEqual([
      expect.objectContaining({ solar_thermal_favourable: null }),
      expect.objectContaining({ solar_thermal_favourable: null }),
      expect.objectContaining({ probe_minor_geothermal: null }),
      expect.objectContaining({ aquifer_geothermal_potential: 'high' }),
    ]);
    await expect(
      withDuckDb((connection) =>
        warningMessages(connection, renewableWarnings(rowsOf(lines))),
      ),
    ).resolves.toEqual([
      'bdnb: unknown batenr_eligibilite_gmi_sonde_200 value "Éligible" (1 rows)',
      'bdnb: unknown batenr_favorabilite_solaire_thermique value "true" (2 rows)',
    ]);
  });
});
