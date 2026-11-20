import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { rentMap } from './rent-map.ts';

const HEADER =
  '"id_zone";"INSEE_C";"LIBGEO";"EPCI";"DEP";"REG";"loypredm2";"lwr.IPm2";"upr.IPm2";"TYPPRED";"nbobs_com";"nbobs_mail";"R2_adj"';

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${[HEADER, ...lines].join('\r\n')}\r\n`);
  return file;
}

async function communeRents(
  apartments: readonly string[],
  houses: readonly string[],
) {
  directory = mkdtempSync(join(tmpdir(), 'rent-map-'));
  const [output] = rentMap.outputs([
    csv('pred-app-mef-dhup.csv', apartments),
    csv('pred-mai-mef-dhup.csv', houses),
  ]);
  if (output === undefined) throw new Error('No commune_rent output');
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(output.query);
    return reader.getRowObjectsJson();
  });
}

describe('rent map', () => {
  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('keeps the apartment and house rents of the pilot communes, decimals read with a comma', async () => {
    const rents = await communeRents(
      [
        '"2720";"31044";"Balma";"243100518";"31";"76";13,5358505647307;11,7483799475194;15,5952779301632;"commune";2253;2360;0,905787871496909',
        '"1091";"31076";"Bordes-de-Rivière";"200072643";"31";"76";8,9;7,1;11,2;"maille";3;599;0,78',
      ],
      [
        '"1168";"31411";"Pechbusque";"243100633";"31";"76";12,3749585955724;9,12635612796641;16,7799281657284;"maille";11;7419;0,803161678474562',
      ],
    );

    expect(rents).toEqual([
      {
        commune_code: '31044',
        property_type: 'apartment',
        rent_per_sqm: 13.5358505647307,
        lower_per_sqm: 11.7483799475194,
        upper_per_sqm: 15.5952779301632,
        scale: 'commune',
        listings: 2253,
        adjusted_r2: 0.905787871496909,
      },
      {
        commune_code: '31411',
        property_type: 'house',
        rent_per_sqm: 12.3749585955724,
        lower_per_sqm: 9.12635612796641,
        upper_per_sqm: 16.7799281657284,
        scale: 'maille',
        listings: 11,
        adjusted_r2: 0.803161678474562,
      },
    ]);
  });
});
