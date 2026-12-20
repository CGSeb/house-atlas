import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { warningMessages } from '../extract.ts';
import { census } from './census.ts';

const header =
  'GEO;GEO_OBJECT;RP_MEASURE;LAB_IRIS;L_STAY;NRG_SRC;CARS;CARPARK;UFS;OCS;TDW;TSH;NOR;BUILD_END;OBS_VALUE';
function rows(code: string) {
  const start =
    code +
    ';' +
    (code.length === 5 ? 'COM' : 'IRIS') +
    ';DWELLINGS;5;_T;_T;_T;_T;_T;';
  return [
    '_T;_T;_T;_T;_T;36.7',
    'DW_MAIN;_T;_T;_T;_T;30.1',
    'DW_SEC_DW_OCC;_T;_T;_T;_T;6.6',
    'DW_VAC;_T;_T;_T;_T;0',
    ...['1', '2', '3T6'].map((v, i) => `_T;${v};_T;_T;_T;${i}`),
    ...['100', '211', '221', '212_222', '300'].map(
      (v, i) => `DW_MAIN;_T;${v};_T;_T;${i}`,
    ),
    ...['R1', 'R2', 'R3', 'R4', 'R_GE5'].map(
      (v, i) => `DW_MAIN;_T;_T;${v};_T;${i}`,
    ),
    ...[
      'Y_LT1919',
      'Y1919T1945',
      'Y1946T1970',
      'Y1971T1990',
      'Y1991T2005',
      'Y2006TAAAA',
    ].map((v, i) => `DW_MAIN;_T;_T;_T;${v};${i}`),
  ].map((row) => start + row);
}
it('keeps exact in-territory counts and warns once per unusable zone in code order', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'census-'));
  try {
    const file = join(dir, 'data.csv');
    const good = rows('310440101');
    writeFileSync(
      file,
      [
        header,
        ...good,
        ...rows('31411'),
        ...rows('310760101'),
        ...good.map((row) => row.replace('DWELLINGS', 'PERSONS')),
        ...good.map((row) => row.replace(';5;_T', ';5;Y1')),
        '310440101;IRIS;DWELLINGS;3;_T;_T;_T;_T;_T;DW_MAIN;1;_T;_T;_T;99',
        ...rows('310440105').slice(1),
        ...rows('310440104').map((row) => row.replace('36.7', 'bad')),
        ...rows('310440103').map((row) => row.replace('36.7', '-1')),
        ...rows('310440102'),
        ...rows('310440102'),
      ].join('\n'),
    );
    const [out] = census.outputs([file]);
    if (!out?.warnings) throw new Error('Missing census warnings');
    const warnings = out.warnings;
    await withDuckDb(async (db) => {
      const result = await db.runAndReadAll(out.query);
      expect(result.getRowObjectsJson()).toMatchObject([
        {
          iris_code: '310440101',
          quality_label: '5',
          dwellings: '36.7',
          main_residences: '30.1',
          vacant_dwellings: '0',
          other_dwellings: '2',
          free_occupants: '4',
          rooms_5_or_more: '4',
          built_2006_2020: '5',
        },
        { iris_code: '314110000' },
      ]);
      expect(await warningMessages(db, warnings)).toEqual(
        [2, 3, 4, 5].map((i) => `census: unusable housing row "31044010${i}"`),
      );
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
