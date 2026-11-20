import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { bdnb } from './bdnb.ts';

const PILOT_BUILDING = '11426NWYVZA5';
const OTHER_PILOT_BUILDING = '11976C56CNEJ';

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${lines.join('\n')}\n`);
  return file;
}

async function characteristics() {
  const files = [
    csv('links.csv', [
      'rnb_id;batiment_construction_id',
      `${PILOT_BUILDING};bc-small`,
      `${PILOT_BUILDING};bc-large`,
      `${PILOT_BUILDING};bc-fictive`,
      'OUTSIDE00001;bc-large',
      'OUTSIDE00002;bc-large',
      `${OTHER_PILOT_BUILDING};bc-alone`,
    ]),
    csv('constructions.csv', [
      'batiment_construction_id;batiment_groupe_id;s_geom_cstr;hauteur;fictive_hauteur_cstr',
      'bc-small;bg-small;20;9.4;0',
      'bc-large;bg-large;120;6.2;0',
      'bc-fictive;bg-large;10;25;1',
      'bc-alone;bg-alone;80;0;0',
    ]),
    csv('ffo.csv', [
      'batiment_groupe_id;nb_niveau;annee_construction;usage_niveau_1_txt;mat_mur_txt;mat_toit_txt;nb_log',
      'bg-large;2;1975;Résidentiel individuel;BETON - BRIQUES;TUILES;1',
      'bg-alone;0;;;INDETERMINE;;0',
    ]),
    csv('rnc.csv', [
      'batiment_groupe_id;numero_immat_principal',
      'bg-large;AA0000001',
    ]),
  ];
  const [output] = bdnb.outputs(files);
  if (output === undefined) throw new Error('No building_characteristics');
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(output.query);
    return reader.getRowObjectsJson();
  });
}

describe('bdnb building characteristics', () => {
  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('takes the group of the largest construction and the tallest real height', async () => {
    directory = mkdtempSync(join(tmpdir(), 'bdnb-'));

    expect(await characteristics()).toEqual([
      {
        rnb_id: PILOT_BUILDING,
        group_id: 'bg-large',
        group_building_count: 3,
        usage: 'Résidentiel individuel',
        construction_year: 1975,
        wall_materials: 'BETON - BRIQUES',
        roof_materials: 'TUILES',
        level_count: 2,
        dwelling_count: 1,
        height: 9.4,
        condominium_id: 'AA0000001',
      },
      {
        rnb_id: OTHER_PILOT_BUILDING,
        group_id: 'bg-alone',
        group_building_count: 1,
        usage: null,
        construction_year: null,
        wall_materials: 'INDETERMINE',
        roof_materials: null,
        level_count: null,
        dwelling_count: 0,
        height: null,
        condominium_id: null,
      },
    ]);
  });
});
