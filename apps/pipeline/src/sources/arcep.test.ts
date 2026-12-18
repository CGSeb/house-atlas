import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { selectSources, warningMessages } from '../extract.ts';
import { arcep, internetOutputs } from './arcep.ts';

const HOME = '31044_0700_00001';
const OTHER = '31044_0700_00002';
const OUTSIDE = '31555_0100_00001';

const BUILDING_HEADER =
  'imb_id;imb_x;imb_y;imb_code;imb_code_insee;imb_nbr_logloc;imb_source;imb_type;addr_code;imb_num;addr_numero;addr_rep;addr_nom_voie;addr_nom_ld;addr_code_insee;addr_nom_commune;addr_id_fantoir;addr_source';

const OFFER_HEADER =
  'imb_id;addr_code;imb_code;code_operateur;code_techno;classe_debit_montant;classe_debit_descendant;limitation;saturation';

const OPERATORS = [
  'code;code_interop;nom',
  'ORAN;;Orange',
  'FREE;;Free',
  'SFR0;;SFR',
  'SFR1;;SFR ',
  'NORD;;Nordnet',
  'CCC;;Opérateurs: données en cours de collecte',
  'CCCC;;Opérateurs: données en cours de collecte',
];

interface Building {
  id: string;
  address?: string;
  source?: string;
  dwellings?: string;
}

interface Offer {
  building?: string;
  operator?: string;
  technology?: string;
  download?: string;
  saturation?: string;
}

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${lines.join('\n')}\n`);
  return file;
}

const buildingLine = ({
  id,
  address = HOME,
  source = 'ban',
  dwellings = '1',
}: Building): string =>
  `${id};574000.1;6279000.2;IMB-31044-${id};31044;${dwellings};fo;PA;${address};;1;;Rue des Fibres;;31044;Balma;31044_0700;${source}`;

const offerLine = ({
  building = '1',
  operator = 'ORAN',
  technology = 'FO',
  download = 'THD1G',
  saturation = '',
}: Offer): string =>
  `${building};${HOME};IMB-31044-${building};${operator};${technology};THD1G;${download};;${saturation}`;

const ADDRESSES = `(SELECT unnest(['${HOME}', '${OTHER}']) AS id)`;

async function extracted(
  buildings: readonly Building[],
  offers: readonly Offer[],
) {
  const [addressOutput, accessOutput] = internetOutputs(ADDRESSES, {
    buildings: csv('base_imb.csv', [
      BUILDING_HEADER,
      ...buildings.map(buildingLine),
    ]),
    eligibility: csv('actuel.csv', [OFFER_HEADER, ...offers.map(offerLine)]),
    operators: csv('operateur.csv', OPERATORS),
  });
  if (accessOutput?.warnings === undefined || addressOutput === undefined) {
    throw new Error('No internet outputs');
  }
  const { warnings } = accessOutput;
  return withDuckDb(async (connection) => ({
    addresses: (
      await connection.runAndReadAll(addressOutput.query)
    ).getRowObjectsJson(),
    accesses: (
      await connection.runAndReadAll(accessOutput.query)
    ).getRowObjectsJson(),
    warnings: await warningMessages(connection, warnings),
  }));
}

const access = (
  technology: string,
  values: Record<string, unknown> = {},
): Record<string, unknown> => ({
  address_id: HOME,
  technology,
  building_count: 1,
  download_class: 'THD1G',
  operators: ['Orange'],
  ...values,
});

describe('arcep internet access', () => {
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'arcep-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('reads the addresses extracted by ban, after it, into its two tables', () => {
    const outputs = arcep.outputs(['', '', '']);
    const ids = selectSources([]).map(({ id }) => id);

    expect(outputs.map(({ table }) => table)).toEqual([
      'internet_address',
      'internet_access',
    ]);
    expect(outputs[0]?.query).toContain('address.parquet');
    expect(ids.indexOf('arcep')).toBeGreaterThan(ids.indexOf('ban'));
    expect(selectSources(['arcep'])).toEqual([arcep]);
  });

  it('names each of the seven technologies', async () => {
    const codes = ['FO', 'COAX', 'CU', 'THDR', 'WMX', '4GF', 'SAT'];
    const { accesses, warnings } = await extracted(
      [{ id: '1' }],
      codes.map((technology) => ({ technology })),
    );

    expect(accesses.map(({ technology }) => technology)).toEqual([
      'cable',
      'copper',
      'fastRadio',
      'fibre',
      'fixed4g',
      'radio',
      'satellite',
    ]);
    expect(warnings).toEqual([]);
  });

  it.each(['HD05', 'HD3', 'BHD8', 'THD30', 'THD100', 'THD1G'])(
    'keeps the download class %s',
    async (download) => {
      const { accesses } = await extracted([{ id: '1' }], [{ download }]);

      expect(accesses).toEqual([access('fibre', { download_class: download })]);
    },
  );

  it('drops the ineligible and the saturated offers, without a warning', async () => {
    const { accesses, warnings } = await extracted(
      [{ id: '1' }],
      [
        { technology: 'CU', download: 'INEL' },
        { technology: 'SAT', saturation: 't' },
        { technology: '4GF', saturation: 'true' },
        { technology: 'FO', saturation: 'f' },
        { technology: 'COAX', saturation: '' },
      ],
    );

    expect(accesses.map(({ technology }) => technology)).toEqual([
      'cable',
      'fibre',
    ]);
    expect(warnings).toEqual([]);
  });

  it('keeps an address whose offers are all dropped, without an access', async () => {
    const { addresses, accesses } = await extracted(
      [{ id: '1' }],
      [{ download: 'INEL' }, { saturation: 't' }],
    );

    expect(addresses).toEqual([{ address_id: HOME, building_count: 1 }]);
    expect(accesses).toEqual([]);
  });

  it('counts the buildings of the address, and those offering each technology', async () => {
    const { addresses, accesses } = await extracted(
      [{ id: '1' }, { id: '2', dwellings: '0' }],
      [
        { building: '1', technology: 'FO' },
        { building: '1', technology: 'SAT' },
        { building: '2', technology: 'SAT' },
      ],
    );

    expect(addresses).toEqual([{ address_id: HOME, building_count: 2 }]);
    expect(accesses).toEqual([
      access('fibre'),
      access('satellite', { building_count: 2 }),
    ]);
  });

  it('keeps the best download class among the operators and the buildings', async () => {
    const { accesses } = await extracted(
      [{ id: '1' }, { id: '2' }],
      [
        { building: '1', operator: 'ORAN', download: 'THD30' },
        { building: '2', operator: 'FREE', download: 'THD100' },
        { building: '2', operator: 'NORD', download: 'BHD8' },
      ],
    );

    expect(accesses).toEqual([
      access('fibre', {
        building_count: 2,
        download_class: 'THD100',
        operators: ['Free', 'Nordnet', 'Orange'],
      }),
    ]);
  });

  it('names an operator once, its name trimmed, over lines and codes', async () => {
    const { accesses } = await extracted(
      [{ id: '1' }, { id: '2' }],
      [
        { building: '1', operator: 'SFR0' },
        { building: '2', operator: 'SFR0' },
        { building: '2', operator: 'SFR1' },
      ],
    );

    expect(accesses).toEqual([
      access('fibre', { building_count: 2, operators: ['SFR'] }),
    ]);
  });

  it('attaches only the BAN addresses of the territory', async () => {
    const { addresses, accesses } = await extracted(
      [
        { id: '1' },
        { id: '2', address: OTHER, source: 'fo' },
        { id: '3', address: OUTSIDE },
      ],
      [{ building: '1' }, { building: '2' }, { building: '3' }],
    );

    expect(addresses).toEqual([{ address_id: HOME, building_count: 1 }]);
    expect(accesses).toEqual([access('fibre')]);
  });

  it('reports the unknown technologies, classes and operators of the attached offers', async () => {
    const { accesses, warnings } = await extracted(
      [{ id: '1' }, { id: '9', address: OUTSIDE }],
      [
        { technology: 'LIFI' },
        { technology: 'LIFI', operator: 'ACME' },
        { technology: 'CU', download: 'THD10G' },
        { technology: 'SAT', operator: 'ACME' },
        { technology: '4GF', operator: '' },
        { technology: '', download: '' },
        { technology: 'COAX', operator: 'ZZZZ', download: 'INEL' },
        { building: '9', technology: 'WIFI' },
      ],
    );

    expect(accesses).toEqual([
      access('fixed4g', { operators: [] }),
      access('satellite', { operators: [] }),
    ]);
    expect(warnings).toEqual([
      'arcep: unknown classe_debit_descendant value "" (1 rows)',
      'arcep: unknown classe_debit_descendant value "THD10G" (1 rows)',
      'arcep: unknown code_operateur value "" (1 rows)',
      'arcep: unknown code_operateur value "ACME" (2 rows)',
      'arcep: unknown code_techno value "" (1 rows)',
      'arcep: unknown code_techno value "LIFI" (2 rows)',
    ]);
  });

  it('keeps and reports an offer of unknown saturation', async () => {
    const { accesses, warnings } = await extracted(
      [{ id: '1' }],
      [{ saturation: 'x' }, { saturation: 'x', technology: 'SAT' }],
    );

    expect(accesses).toEqual([access('fibre'), access('satellite')]);
    expect(warnings).toEqual(['arcep: unknown saturation value "x" (2 rows)']);
  });

  it('keeps the access of an operator still being collected, without its name', async () => {
    const { accesses, warnings } = await extracted(
      [{ id: '1' }],
      [
        { operator: 'CCC' },
        { technology: 'SAT', operator: 'CCCC' },
        { technology: 'SAT', operator: 'NORD' },
      ],
    );

    expect(accesses).toEqual([
      access('fibre', { operators: [] }),
      access('satellite', { operators: ['Nordnet'] }),
    ]);
    expect(warnings).toEqual([]);
  });
});
