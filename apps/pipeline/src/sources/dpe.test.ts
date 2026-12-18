import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { withDuckDb } from '../duckdb.ts';
import { toNdjson } from '../raw-files.ts';
import { sqlString } from '../sql.ts';
import { DETAIL_COLUMNS } from './dpe-details.ts';
import {
  dpe,
  energyDiagnosisQuery,
  requestedColumns,
  typedAddressKey,
  typedAddressNamesStreet,
} from './dpe.ts';

const select = (expression: string): Promise<unknown> =>
  withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT ${expression} AS value`,
    );
    return reader.getRowObjectsJS()[0]?.['value'];
  });

const keyOf = (typed: string | null): Promise<unknown> =>
  select(typedAddressKey(typed === null ? 'NULL::VARCHAR' : sqlString(typed)));

const names = (typed: string, street: string): Promise<unknown> =>
  select(typedAddressNamesStreet(sqlString(typed), sqlString(street)));

describe('typedAddressKey', () => {
  it.each([
    ['77 des pyrénées', '00077'],
    ['17bis Rue d’Estiennes D’Orves', '00017_bis'],
    ['3 Bis Impasse Las Carreroles', '00003_bis'],
    ['5 TER chemin', '00005_ter'],
    ['8 quater', '00008_quater'],
    ['12 B', '00012_b'],
    ['12b allée', '00012_b'],
    ['12 Av Henri Dunant', '00012'],
    ['12-14 rue des Lilas', '00012'],
    ['  9 rue', '00009'],
  ])('reads « %s » as %s', async (typed, key) => {
    await expect(keyOf(typed)).resolves.toBe(key);
  });

  it.each([
    [''],
    ['Allées de Gramont'],
    ['Lieu-dit Reguo Loungo'],
    [null],
    ['123456 rue'],
    ['99999999999999999999 rue'],
  ])('finds no number in « %s »', async (typed) => {
    await expect(keyOf(typed)).resolves.toBeNull();
  });
});

describe('typedAddressNamesStreet', () => {
  it('finds a street word without accents or case', async () => {
    await expect(names('77 des pyrénées', 'Route des Pyrénées')).resolves.toBe(
      true,
    );
  });

  it('accepts one letter apart in a short word, two in a long one', async () => {
    await expect(
      names("17bis Rue d'Estiennes D'Orves", "Rue d'Estienne d'Orves"),
    ).resolves.toBe(true);
    await expect(
      names('3 Bis Impasse Las Carreroles', 'Impasse Las Carrerroles'),
    ).resolves.toBe(true);
    await expect(names('4 rue Mouline', 'Rue des Moulins')).resolves.toBe(true);
    await expect(names('4 rue Mouli', 'Rue des Moulins')).resolves.toBe(false);
  });

  it('rejects a typed address that names another street', async () => {
    await expect(names('Allées de Gramont', 'Rue des Antilles')).resolves.toBe(
      false,
    );
  });

  it('ignores the street type and words shorter than four letters', async () => {
    await expect(names('12 route du Lac', 'Route du Bac')).resolves.toBe(false);
    await expect(names('12 rue Lac', 'Rue du Lac')).resolves.toBe(false);
  });
});

interface Diagnosis {
  id: string;
  banId: string | null;
  typed: string | null;
  isNew: boolean;
}

const ADDRESSES = `(VALUES
  ('31411_0003_00077', 'Route des Pyrénées'),
  ('31044_0324_00017_bis', 'Rue d''Estienne d''Orves'),
  ('31044_0599_00004', 'Rue des Antilles')
) AS address(id, street)`;

const AttachedSchema = z.object({
  id: z.string(),
  address_id: z.string().nullable(),
});

const nullable = (value: string | null): string =>
  value === null ? 'NULL' : sqlString(value);

const attachedAddresses = (
  diagnoses: readonly Diagnosis[],
): Promise<Record<string, unknown>> =>
  withDuckDb(async (connection) => {
    const values = diagnoses
      .map(
        ({ id, banId, typed, isNew }) =>
          `(${sqlString(id)}, ${nullable(banId)}, ${nullable(typed)}, ${isNew})`,
      )
      .join(', ');
    const rows = `SELECT numero_dpe, NULL AS numero_dpe_remplace,
        NULL AS date_etablissement_dpe, NULL AS etiquette_dpe, NULL AS etiquette_ges,
        NULL AS type_batiment, NULL AS annee_construction, NULL AS surface_habitable_logement,
        identifiant_ban, adresse_brut, NULL AS id_rnb, NULL AS code_insee_ban,
        NULL AS numero_dpe_immeuble_associe, is_new,
        ${Object.keys(DETAIL_COLUMNS)
          .map((column) => `NULL::VARCHAR AS ${column}`)
          .join(', ')}
      FROM (VALUES ${values}) AS line(numero_dpe, identifiant_ban, adresse_brut, is_new)`;
    const reader = await connection.runAndReadAll(
      energyDiagnosisQuery(rows, ADDRESSES),
    );
    return Object.fromEntries(
      AttachedSchema.array()
        .parse(reader.getRowObjectsJS())
        .map(({ id, address_id }) => [id, address_id]),
    );
  });

describe('energyDiagnosisQuery', () => {
  it('attaches a new DPE placed on a street to the address of its typed number', async () => {
    await expect(
      attachedAddresses([
        { id: 'A', banId: '31411_0003', typed: '77 des pyrénées', isNew: true },
        {
          id: 'B',
          banId: '31044_0324',
          typed: "17bis Rue d'Estiennes D'Orves",
          isNew: true,
        },
      ]),
    ).resolves.toEqual({ A: '31411_0003_00077', B: '31044_0324_00017_bis' });
  });

  it('leaves a new DPE without address when its typed number is not on the street', async () => {
    await expect(
      attachedAddresses([
        { id: 'A', banId: '31411_0003', typed: '78 des pyrénées', isNew: true },
        {
          id: 'B',
          banId: '31411_0003',
          typed: '77 bis des pyrénées',
          isNew: true,
        },
      ]),
    ).resolves.toEqual({ A: null, B: null });
  });

  it('leaves a new DPE without address when its typed address names another street', async () => {
    await expect(
      attachedAddresses([
        {
          id: 'A',
          banId: '31044_0599',
          typed: '4 Allées de Gramont',
          isNew: true,
        },
      ]),
    ).resolves.toEqual({ A: null });
  });

  it('leaves a new DPE without address when it has no number or no street', async () => {
    await expect(
      attachedAddresses([
        {
          id: 'A',
          banId: '31411_0003',
          typed: 'Route des Pyrénées',
          isNew: true,
        },
        { id: 'B', banId: '31411_0003', typed: '', isNew: true },
        { id: 'C', banId: '31411_0003', typed: null, isNew: true },
        { id: 'D', banId: null, typed: '77 des pyrénées', isNew: true },
      ]),
    ).resolves.toEqual({ A: null, B: null, C: null, D: null });
  });

  it('keeps the BAN identifier of the other DPE as it is', async () => {
    await expect(
      attachedAddresses([
        {
          id: 'A',
          banId: '31044_0324_00013',
          typed: '77 des pyrénées',
          isNew: true,
        },
        {
          id: 'B',
          banId: '31411_0003',
          typed: '77 des pyrénées',
          isNew: false,
        },
      ]),
    ).resolves.toEqual({ A: '31044_0324_00013', B: '31411_0003' });
  });
});

const BuildingDiagnosisSchema = z.object({
  id: z.string(),
  building_type: z.string().nullable(),
  building_diagnosis_id: z.string().nullable(),
});

describe('dpe outputs', () => {
  it('loads the associated building DPE number, empty when the ADEME does not give it', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'dpe-'));
    const file = join(directory, 'dpe-31044.ndjson');
    writeFileSync(
      file,
      toNdjson([
        {
          numero_dpe: '2331E0000001A',
          type_batiment: 'appartement',
          numero_dpe_immeuble_associe: '2331E0000009I',
        },
        { numero_dpe: '2331E0000002A', type_batiment: 'appartement' },
        {
          numero_dpe: '2331E0000003A',
          type_batiment: 'appartement',
          numero_dpe_immeuble_associe: '',
        },
        {
          numero_dpe: '2331E0000009I',
          type_batiment: 'immeuble',
          numero_dpe_immeuble_associe: null,
        },
      ]),
    );
    const [output] = dpe.outputs([file]);
    try {
      const rows = await withDuckDb(async (connection) => {
        const reader = await connection.runAndReadAll(
          `SELECT id, building_type, building_diagnosis_id FROM (${output?.query ?? ''})`,
        );
        return BuildingDiagnosisSchema.array().parse(reader.getRowObjectsJS());
      });
      expect(rows).toEqual([
        {
          id: '2331E0000001A',
          building_type: 'appartement',
          building_diagnosis_id: '2331E0000009I',
        },
        {
          id: '2331E0000002A',
          building_type: 'appartement',
          building_diagnosis_id: null,
        },
        {
          id: '2331E0000003A',
          building_type: 'appartement',
          building_diagnosis_id: null,
        },
        {
          id: '2331E0000009I',
          building_type: 'immeuble',
          building_diagnosis_id: null,
        },
      ]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

describe('requestedColumns', () => {
  const details = [
    'qualite_isolation_enveloppe',
    'qualite_isolation_murs',
    'qualite_isolation_plancher_haut_comble_amenage',
    'qualite_isolation_plancher_bas',
    'qualite_isolation_menuiseries',
    'type_energie_principale_chauffage',
    'type_installation_chauffage',
    'type_energie_principale_ecs',
    'type_ventilation',
    'surface_climatisee',
    'indicateur_confort_ete',
    'conso_5_usages_par_m2_ep',
    'cout_total_5_usages',
    'conso_5_usages_ef',
  ];
  const unpublishedByNew = [
    'qualite_isolation_plancher_haut_comble_perdu',
    'qualite_isolation_plancher_haut_toit_terrasse',
    'type_energie_climatisation',
  ];

  it('asks the existing dwellings for every detail column', () => {
    expect(requestedColumns('dpe03existant')).toEqual(
      expect.arrayContaining([...details, ...unpublishedByNew]),
    );
  });

  it('never asks the new dwellings for a column they do not publish', () => {
    const columns = requestedColumns('dpe02neuf');
    expect(columns).toEqual(expect.arrayContaining(details));
    for (const column of unpublishedByNew) {
      expect(columns).not.toContain(column);
    }
  });
});
