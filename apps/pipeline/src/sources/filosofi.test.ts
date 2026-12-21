import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { warningMessages } from '../extract.ts';
import { filosofi } from './filosofi.ts';

const irisHeader = 'IRIS;DISP_Q121;DISP_MED21;DISP_Q321;DISP_NOTE21';
const comHeader = 'CODGEO;Q121;Q221;Q321';

async function run(iris: string, com: string) {
  const dir = mkdtempSync(join(tmpdir(), 'filosofi-'));
  try {
    const irisFile = join(dir, 'iris.csv');
    const comFile = join(dir, 'com.csv');
    writeFileSync(irisFile, iris);
    writeFileSync(comFile, com);
    const [out] = filosofi.outputs([irisFile, comFile]);
    if (!out) throw new Error('Missing output');
    const warnings = out.warnings;
    if (!warnings) throw new Error('Missing warnings');
    return await withDuckDb(async (db) => ({
      rows: (await db.runAndReadAll(out.query)).getRowObjectsJS(),
      warnings: await warningMessages(db, warnings),
    }));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const plain = (rows: readonly Record<string, unknown>[]) =>
  rows.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([name, value]) => [
        name,
        typeof value === 'bigint' ? Number(value) : value,
      ]),
    ),
  );

it('keeps a quartier, its commune, the unpublished and the median-only zones, and gives the unsplit commune two rows', async () => {
  const { rows, warnings } = await run(
    [
      irisHeader,
      '310440101;19500;25980;33070;0',
      '310440107;ns;ns;ns;0',
      '310440102;nd;36660;nd;0',
      '315550101;100;200;300;0',
    ].join('\n'),
    [
      comHeader,
      '31044;20260;28580;38470',
      '31411;s;36660;s',
      '31555;s;s;s',
    ].join('\n'),
  );
  expect(plain(rows)).toEqual([
    {
      area_code: '31044',
      first_quartile: 20260,
      median: 28580,
      third_quartile: 38470,
    },
    {
      area_code: '310440101',
      first_quartile: 19500,
      median: 25980,
      third_quartile: 33070,
    },
    {
      area_code: '310440102',
      first_quartile: null,
      median: 36660,
      third_quartile: null,
    },
    {
      area_code: '310440107',
      first_quartile: null,
      median: null,
      third_quartile: null,
    },
    {
      area_code: '31411',
      first_quartile: null,
      median: 36660,
      third_quartile: null,
    },
    {
      area_code: '314110000',
      first_quartile: null,
      median: 36660,
      third_quartile: null,
    },
  ]);
  expect(warnings).toEqual([]);
});

it('never stores nor reports a zone outside the territory, even an unusable one', async () => {
  const { rows, warnings } = await run(
    [irisHeader, '315550101;bad;;9.5;0', '315550102;1;2;3;0'].join('\n'),
    [comHeader, '31555;bad;0;-5'].join('\n'),
  );
  expect(rows).toEqual([]);
  expect(warnings).toEqual([]);
});

it('reports one line per unusable zone in code order and stores none of them', async () => {
  const { rows, warnings } = await run(
    [
      irisHeader,
      '310440101;;25980;33070;0',
      '310440102;19500.5;25980;33070;0',
      '310440103;19500;25980;33070;0',
      '310440103;19500;25980;33070;0',
      '310440104;33070;25980;19500;0',
      '310440105;19500;25980;33070;0',
      '310440106;33070;ns;19500;0',
      '315550101;bad;bad;bad;0',
    ].join('\n'),
    [comHeader, '31044;12.5;28580;38470', '31411;0;s;s'].join('\n'),
  );
  expect(plain(rows)).toEqual([
    {
      area_code: '310440105',
      first_quartile: 19500,
      median: 25980,
      third_quartile: 33070,
    },
  ]);
  expect(warnings).toEqual(
    [
      '31044',
      '310440101',
      '310440102',
      '310440103',
      '310440104',
      '310440106',
      '31411',
    ].map((code) => `filosofi: unusable living standard row "${code}"`),
  );
});
