import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { warningMessages } from '../extract.ts';
import { bdnb } from './bdnb.ts';

const PARCEL = '31044000AB0001';
const OTHER_PARCEL = '31411000CD0002';
const OUTSIDE_PARCEL = '31555000EF0003';

const SITADEL_HEADER =
  'type_numero_dau;code_departement_insee;code_commune_insee;etat_avancement_projet;date_reelle_autorisation;code_activite_principale_demandeur;categorie_juridique_demandeur;denomination_demandeur;siren_demandeur;siret_demandeur;nature_projet;nb_log_tot_crees;s_hab_creee;s_loc_creee';

const RELATION_HEADER =
  'type_numero_dau;parcelle_id;code_departement_insee;dau_monoparcelle;type_appariement;fiabilite_appariement';

interface Permit {
  number: string;
  progress?: string;
  date?: string;
  nature?: string;
  dwellings?: string;
  housing?: string;
  premises?: string;
}

interface Relation {
  number: string;
  parcel?: string;
  single?: '0' | '1';
  match?: string;
}

const onOtherParcel = (number: string, match: string): Relation => ({
  number,
  parcel: OTHER_PARCEL,
  single: '0',
  match,
});

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${lines.join('\n')}\n`);
  return file;
}

const permitLine = ({
  number,
  progress = 'Terminé',
  date = '2021/03/04',
  nature = 'nouvelle construction',
  dwellings = '1.000',
  housing = '120.000',
  premises = '0.000',
}: Permit): string =>
  `${number};"31";"31044";${progress};${date};4110A;5710;ACME PROMOTION;123456789;12345678900011;${nature};${dwellings};${housing};${premises}`;

const relationLine = ({
  number,
  parcel = PARCEL,
  single = '1',
  match = 'parcelle',
}: Relation): string =>
  `${number};${parcel};"31";${single};${match};très fiable`;

async function extracted(
  permits: readonly Permit[],
  relations: readonly Relation[],
) {
  const files = [
    ...Array.from({ length: 9 }, (_, index) => `unused-${index}.csv`),
    csv('sitadel.csv', [SITADEL_HEADER, ...permits.map(permitLine)]),
    csv('relations.csv', [RELATION_HEADER, ...relations.map(relationLine)]),
  ];
  const output = bdnb
    .outputs(files)
    .find(({ table }) => table === 'parcel_permit');
  if (output?.warnings === undefined) {
    throw new Error('No parcel_permit');
  }
  const { query, warnings } = output;
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(query);
    return {
      query,
      warnings: await warningMessages(connection, warnings),
      warningsQuery: warnings,
      columns: reader.columnNames(),
      rows: reader.getRowObjectsJson(),
    };
  });
}

const row = (
  permitNumber: string,
  values: Record<string, unknown> = {},
): Record<string, unknown> => ({
  parcel_id: PARCEL,
  permit_number: permitNumber,
  kind: 'building',
  authorized_on: '2021-03-04',
  nature: 'newConstruction',
  created_dwelling_count: 1,
  created_housing_area: 120,
  created_premises_area: null,
  progress: 'completed',
  link: 'parcel',
  ...values,
});

describe('bdnb parcel permits', () => {
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'bdnb-permits-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('keeps the parcel links and the address links of a single parcel, in the territory', async () => {
    const { rows } = await extracted(
      [
        { number: 'PC03104421C0001' },
        { number: 'PC03104421C0002' },
        { number: 'PC03104421C0003' },
        { number: 'PC03104421C0004' },
        { number: 'PC03104421C0005' },
      ],
      [
        { number: 'PC03104421C0001', single: '0', match: 'parcelle' },
        { number: 'PC03104421C0002', match: 'parcelle + adresse' },
        onOtherParcel('PC03104421C0002', 'parcelle + adresse'),
        { number: 'PC03104421C0003', match: 'adresse' },
        { number: 'PC03104421C0004', single: '0', match: 'adresse' },
        onOtherParcel('PC03104421C0004', 'adresse'),
        { number: 'PC03104421C0005', parcel: OUTSIDE_PARCEL },
        { number: 'PC03104421C0009' },
      ],
    );

    expect(rows).toEqual([
      row('PC03104421C0001'),
      row('PC03104421C0002'),
      row('PC03104421C0003', { link: 'address' }),
      row('PC03104421C0002', { parcel_id: OTHER_PARCEL }),
    ]);
  });

  it('gives the kind of each prefix and reports an unknown one, without its other values', async () => {
    const { rows, warnings } = await extracted(
      [
        { number: 'PC03104421C0001' },
        { number: 'DP03104421C0002' },
        { number: 'PD03104421C0003', nature: '' },
        { number: 'PA03104421C0004', nature: '' },
        { number: 'XX03104421C0005', nature: 'inconnue', progress: '?' },
        { number: 'XX03104421C0006' },
        { number: 'ZZ03104421C0007' },
      ],
      [
        { number: 'PC03104421C0001' },
        { number: 'DP03104421C0002' },
        { number: 'PD03104421C0003' },
        { number: 'PA03104421C0004' },
        { number: 'XX03104421C0005' },
        { number: 'XX03104421C0006' },
        { number: 'ZZ03104421C0007', parcel: OUTSIDE_PARCEL },
      ],
    );

    expect(rows).toEqual([
      row('DP03104421C0002', { kind: 'priorDeclaration' }),
      row('PA03104421C0004', { kind: 'development', nature: null }),
      row('PC03104421C0001'),
      row('PD03104421C0003', { kind: 'demolition', nature: null }),
    ]);
    expect(warnings).toEqual([
      'bdnb: unknown type_numero_dau value "XX" (2 rows)',
    ]);
  });

  it('codes each nature and each progress, and reports the unknown values of the kept rows only', async () => {
    const natures = [
      ['nouvelle construction', 'newConstruction'],
      ['extension de surface sans transformation', 'extension'],
      [
        'transformation sans extension ni diminution de surface (inclut les changements de destination, réhabilitations, scissions/regroupements de logements ...)',
        'transformation',
      ],
      [
        'transformation avec extension de surface',
        'transformationWithExtension',
      ],
      [
        'transformation avec diminution de surface',
        'transformationWithReduction',
      ],
      ['diminution de surface sans transformation', 'reduction'],
      ['travaux sur construction existante', 'worksOnExisting'],
      ['', null],
      ['démolition', null],
      ['démolition', null],
    ] as const;
    const progresses = ['Autorisé', 'Commencé', 'Terminé', '', 'Annulé'];
    const progressCodes = ['authorized', 'started', 'completed', null, null];
    const number = (index: number) => `PC0310442${index}C0001`;
    const { rows, warnings } = await extracted(
      [
        ...natures.map(([nature], index) => ({
          number: number(index),
          nature,
          progress: progresses[index % progresses.length] ?? '',
        })),
        { number: 'PC03104420C0099', nature: 'démolition', progress: 'Annulé' },
      ],
      [
        ...natures.map((_, index) => ({ number: number(index) })),
        { number: 'PC03104420C0099', single: '0', match: 'adresse' },
      ],
    );

    expect(rows).toEqual(
      natures.map(([, nature], index) =>
        row(number(index), {
          nature,
          progress: progressCodes[index % progressCodes.length],
        }),
      ),
    );
    expect(warnings).toEqual([
      'bdnb: unknown etat_avancement_projet value "Annulé" (2 rows)',
      'bdnb: unknown nature_projet value "démolition" (2 rows)',
    ]);
  });

  it('stores an unreadable date as empty, without a warning', async () => {
    const { rows, warnings } = await extracted(
      [
        { number: 'PC03104421C0001', date: '2023/02/30' },
        { number: 'PC03104421C0002', date: '04/03/2021' },
        { number: 'PC03104421C0003', date: '' },
        { number: 'PC03104421C0004', date: ' 2019/12/31 ' },
      ],
      [
        { number: 'PC03104421C0001' },
        { number: 'PC03104421C0002' },
        { number: 'PC03104421C0003' },
        { number: 'PC03104421C0004' },
      ],
    );

    expect(rows.map(({ authorized_on }) => authorized_on)).toEqual([
      null,
      null,
      null,
      '2019-12-31',
    ]);
    expect(warnings).toEqual([]);
  });

  it('rounds the counts and areas half up and stores what is not at least 1 as empty', async () => {
    const values = [
      ['0', null],
      ['0.000', null],
      ['-3.000', null],
      ['n/a', null],
      ['', null],
      ['0.4', null],
      ['0.5', 1],
      ['168.5', 169],
      ['168.49', 168],
      ['12.000', 12],
    ] as const;
    const number = (index: number) => `PC0310442${index}C0001`;
    const { rows, warnings } = await extracted(
      values.map(([value], index) => ({
        number: number(index),
        dwellings: value,
        housing: value,
        premises: value,
      })),
      values.map((_, index) => ({ number: number(index) })),
    );

    expect(rows).toEqual(
      values.map(([, stored], index) =>
        row(number(index), {
          created_dwelling_count: stored,
          created_housing_area: stored,
          created_premises_area: stored,
        }),
      ),
    );
    expect(warnings).toEqual([]);
  });

  it('never reads the applicant', async () => {
    const { columns, rows, query, warningsQuery } = await extracted(
      [{ number: 'PC03104421C0001' }],
      [{ number: 'PC03104421C0001' }],
    );

    expect(columns).toEqual([
      'parcel_id',
      'permit_number',
      'kind',
      'authorized_on',
      'nature',
      'created_dwelling_count',
      'created_housing_area',
      'created_premises_area',
      'progress',
      'link',
    ]);
    expect(JSON.stringify(rows)).not.toMatch(/ACME|123456789/);
    expect(query).not.toContain('demandeur');
    expect(warningsQuery).not.toContain('demandeur');
  });
});
