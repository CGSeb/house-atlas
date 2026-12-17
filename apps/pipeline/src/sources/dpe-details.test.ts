import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { withDuckDb } from '../duckdb.ts';
import { warningMessages } from '../extract.ts';
import { sqlString } from '../sql.ts';
import {
  DETAILS_SELECT,
  DETAIL_COLUMNS,
  unknownValuesQuery,
} from './dpe-details.ts';

type Line = Readonly<Record<string, string | null>>;

const value = (text: string | null | undefined): string =>
  text === null || text === undefined ? 'NULL' : sqlString(text);

const rowsOf = (lines: readonly Line[], isNew = false): string =>
  lines
    .map(
      (line) =>
        `SELECT ${Object.keys(DETAIL_COLUMNS)
          .map((column) => `${value(line[column])}::VARCHAR AS ${column}`)
          .join(', ')}, ${isNew} AS is_new`,
    )
    .join(' UNION ALL ');

const DetailsSchema = z.object({
  insulation_overall: z.string().nullable(),
  insulation_walls: z.string().nullable(),
  insulation_roof: z.string().nullable(),
  insulation_floor: z.string().nullable(),
  insulation_windows: z.string().nullable(),
  heating_energy: z.string().nullable(),
  heating_system: z.string().nullable(),
  hot_water_energy: z.string().nullable(),
  ventilation: z.string().nullable(),
  air_conditioning: z.boolean().nullable(),
  summer_comfort: z.string().nullable(),
  primary_energy_per_m2: z.number().nullable(),
  annual_cost: z.number().nullable(),
});

type Details = z.infer<typeof DetailsSchema>;

const detailsOf = (lines: readonly Line[], isNew = false): Promise<Details[]> =>
  withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT ${DETAILS_SELECT} FROM (${rowsOf(lines, isNew)})`,
    );
    return DetailsSchema.array().parse(reader.getRowObjectsJS());
  });

const columnOf = async <K extends keyof Details>(
  column: K,
  lines: readonly Line[],
  isNew = false,
): Promise<Details[K][]> =>
  (await detailsOf(lines, isNew)).map((details) => details[column]);

describe('DPE details', () => {
  it('reads each insulation quality, empty as null', async () => {
    await expect(
      columnOf(
        'insulation_overall',
        [
          'insuffisante',
          'moyenne',
          'bonne',
          'très bonne',
          '',
          null,
          ' bonne ',
        ].map((quality) => ({ qualite_isolation_enveloppe: quality })),
      ),
    ).resolves.toEqual([
      'insufficient',
      'average',
      'good',
      'veryGood',
      null,
      null,
      'good',
    ]);
  });

  it('reads the walls, floor and windows qualities', async () => {
    const [details] = await detailsOf([
      {
        qualite_isolation_murs: 'insuffisante',
        qualite_isolation_plancher_bas: 'moyenne',
        qualite_isolation_menuiseries: 'très bonne',
      },
    ]);
    expect(details).toMatchObject({
      insulation_walls: 'insufficient',
      insulation_floor: 'average',
      insulation_windows: 'veryGood',
    });
  });

  it('takes the worst of the filled roof qualities, null when none is', async () => {
    await expect(
      columnOf('insulation_roof', [
        {
          qualite_isolation_plancher_haut_comble_perdu: 'très bonne',
          qualite_isolation_plancher_haut_comble_amenage: 'moyenne',
          qualite_isolation_plancher_haut_toit_terrasse: 'bonne',
        },
        { qualite_isolation_plancher_haut_toit_terrasse: 'insuffisante' },
        {
          qualite_isolation_plancher_haut_comble_perdu: '',
          qualite_isolation_plancher_haut_comble_amenage: 'bonne',
        },
        { qualite_isolation_plancher_haut_comble_perdu: 'très bonne' },
        {},
      ]),
    ).resolves.toEqual(['average', 'insufficient', 'good', 'veryGood', null]);
  });

  it.each([
    ['Électricité', 'electricity'],
    [
      "Électricité d'origine renouvelable utilisée dans le bâtiment",
      'electricity',
    ],
    ['Gaz naturel', 'gas'],
    ['Réseau de Chauffage urbain', 'heatNetwork'],
    ['Bois – Bûches', 'wood'],
    ['Bois – Granulés (pellets) ou briquettes', 'wood'],
    ['Bois – Plaquettes forestières', 'wood'],
    ['Bois – Plaquettes d’industrie', 'wood'],
    ['Fioul domestique', 'fuelOil'],
    ['GPL', 'lpg'],
    ['Propane', 'lpg'],
    ['Butane', 'lpg'],
    ['Charbon', 'other'],
    ['Réseau de Froid Urbain', 'other'],
    ['Non affecté', null],
    ['', null],
    [null, null],
  ])('reads the energy « %s » as %s', async (energy, code) => {
    const [details] = await detailsOf([
      {
        type_energie_principale_chauffage: energy,
        type_energie_principale_ecs: energy,
      },
    ]);
    expect(details).toMatchObject({
      heating_energy: code,
      hot_water_energy: code,
    });
  });

  it('reads the heating installation', async () => {
    await expect(
      columnOf(
        'heating_system',
        ['individuel', 'collectif', 'mixte (collectif-individuel)', ''].map(
          (system) => ({ type_installation_chauffage: system }),
        ),
      ),
    ).resolves.toEqual(['individual', 'collective', 'mixed', null]);
  });

  it.each([
    ['VMC SF Hygro B après 2012', 'mechanicalSingleFlow'],
    ['VMC Basse pression Auto-réglable', 'mechanicalSingleFlow'],
    [
      'Ventilation mécanique sur conduit existant avant 2013',
      'mechanicalSingleFlow',
    ],
    [
      'VMC DF individuelle avec échangeur à partir de 2013',
      'mechanicalDoubleFlow',
    ],
    ["Ventilation hybride avec entrées d'air hygro après 2012", 'hybrid'],
    [
      "Ventilation naturelle par conduit avec entrées d'air hygro",
      'naturalDuct',
    ],
    ["Ventilation par entrées d'air hautes et basses", 'airVents'],
    ['Ventilation par ouverture des fenêtres', 'windowsOnly'],
    ['Puits climatique avec échangeur avant 2013', 'other'],
    ['Non affecté', null],
    ['', null],
  ])('reads the ventilation « %s » as %s', async (ventilation, family) => {
    await expect(
      columnOf('ventilation', [{ type_ventilation: ventilation }]),
    ).resolves.toEqual([family]);
  });

  it('reads the summer comfort', async () => {
    await expect(
      columnOf(
        'summer_comfort',
        ['insuffisant', 'moyen', 'bon', 'Non affecté', ''].map((comfort) => ({
          indicateur_confort_ete: comfort,
        })),
      ),
    ).resolves.toEqual(['insufficient', 'average', 'good', null, null]);
  });

  it('tells the air conditioning of an existing dwelling, false without any', async () => {
    await expect(
      columnOf('air_conditioning', [
        { type_energie_climatisation: 'Électricité' },
        { surface_climatisee: '12.5' },
        { type_energie_climatisation: '', surface_climatisee: '0' },
        {},
      ]),
    ).resolves.toEqual([true, true, false, false]);
  });

  it('tells the air conditioning of a new dwelling only by its cooled area', async () => {
    await expect(
      columnOf(
        'air_conditioning',
        [{ surface_climatisee: '40' }, { surface_climatisee: '0' }, {}],
        true,
      ),
    ).resolves.toEqual([true, null, null]);
  });

  it('keeps a plausible consumption and cost as they are', async () => {
    const [details] = await detailsOf([
      { conso_5_usages_par_m2_ep: '187.4', cout_total_5_usages: '1234.56' },
    ]);
    expect(details).toMatchObject({
      primary_energy_per_m2: 187.4,
      annual_cost: 1234.56,
    });
  });

  it('empties a consumption out of bounds and its cost with it', async () => {
    const lines = ['0', '-5', '2000.1', 'n/a', ''].map((consumption) => ({
      conso_5_usages_par_m2_ep: consumption,
      cout_total_5_usages: '900',
    }));
    const details = await detailsOf([
      ...lines,
      { conso_5_usages_par_m2_ep: '2000', cout_total_5_usages: '900' },
    ]);
    expect(
      details.map(({ primary_energy_per_m2, annual_cost }) => [
        primary_energy_per_m2,
        annual_cost,
      ]),
    ).toEqual([
      [null, null],
      [null, null],
      [null, null],
      [null, null],
      [null, null],
      [2000, 900],
    ]);
  });

  it('empties a cost that is negative or zero', async () => {
    await expect(
      columnOf(
        'annual_cost',
        ['0', '-10', '', '3'].map((cost) => ({
          conso_5_usages_par_m2_ep: '150',
          cout_total_5_usages: cost,
        })),
      ),
    ).resolves.toEqual([null, null, null, 3]);
  });

  it('stores an unknown value as other or empty, and tells it once per value', async () => {
    const lines: Line[] = [
      {
        type_energie_principale_chauffage: 'Hydrogène',
        type_ventilation: 'Ventilation par la cheminée',
        qualite_isolation_murs: 'excellente',
        type_installation_chauffage: 'partagé',
        indicateur_confort_ete: 'très bon',
        qualite_isolation_plancher_haut_comble_perdu: 'parfaite',
        qualite_isolation_plancher_haut_comble_amenage: 'moyenne',
      },
      { type_energie_principale_chauffage: 'Hydrogène' },
      { type_energie_principale_chauffage: 'Gaz naturel' },
    ];
    const [details] = await detailsOf(lines);
    expect(details).toMatchObject({
      heating_energy: 'other',
      ventilation: 'other',
      insulation_walls: null,
      heating_system: null,
      summer_comfort: null,
      insulation_roof: 'average',
    });
    const messages = await withDuckDb((connection) =>
      warningMessages(connection, unknownValuesQuery(rowsOf(lines))),
    );
    expect(messages).toEqual([
      'dpe: unknown indicateur_confort_ete value "très bon" (1 rows)',
      'dpe: unknown qualite_isolation_murs value "excellente" (1 rows)',
      'dpe: unknown qualite_isolation_plancher_haut_comble_perdu value "parfaite" (1 rows)',
      'dpe: unknown type_energie_principale_chauffage value "Hydrogène" (2 rows)',
      'dpe: unknown type_installation_chauffage value "partagé" (1 rows)',
      'dpe: unknown type_ventilation value "Ventilation par la cheminée" (1 rows)',
    ]);
  });

  it('tells nothing when every value is known or empty', async () => {
    const messages = await withDuckDb((connection) =>
      warningMessages(
        connection,
        unknownValuesQuery(
          rowsOf([
            { type_ventilation: 'Non affecté', qualite_isolation_murs: '' },
            {},
          ]),
        ),
      ),
    );
    expect(messages).toEqual([]);
  });
});
