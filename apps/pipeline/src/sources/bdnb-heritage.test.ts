import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { warningMessages } from '../extract.ts';
import { bdnb } from './bdnb.ts';

const BUILDINGS = [
  '11426NWYVZA5',
  '11976C56CNEJ',
  '119D2CF4QECP',
  '11GK9JA5B8GD',
  '11RK1Y65STMN',
  '125HFE4QSWKX',
] as const;

const URBANISM_HEADER =
  'batiment_groupe_id;code_departement_insee;contrainte_urbanisme_ac1;zone_plu_bati_patrimonial;monument_historique;source_monument_historique;denomination_monument_historique;distance_monument_historique';

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${lines.join('\n')}\n`);
  return file;
}

const files = (urbanism: readonly string[]): string[] => [
  csv('links.csv', [
    'rnb_id;batiment_construction_id',
    ...BUILDINGS.map((rnbId, index) => `${rnbId};bc-${index}`),
  ]),
  csv('constructions.csv', [
    'batiment_construction_id;batiment_groupe_id;s_geom_cstr;hauteur;fictive_hauteur_cstr',
    ...BUILDINGS.map((_, index) => `bc-${index};bg-${index};50;6;0`),
  ]),
  csv('ffo.csv', [
    'batiment_groupe_id;nb_niveau;annee_construction;usage_niveau_1_txt;mat_mur_txt;mat_toit_txt;nb_log',
    'bg-other;1;1990;;;;1',
  ]),
  csv('rnc.csv', ['batiment_groupe_id;numero_immat_principal', 'bg-other;A']),
  csv('renovation.csv', [
    'batiment_groupe_id;batenr_eligibilite_gmi_nappe_200;batenr_potentiel_geothermique_nappe;batenr_potentiel_implantation_puits_nappe;batenr_eligibilite_gmi_sonde_200;batenr_favorabilite_geothermie_nappe;batenr_favorabilite_geothermie_sonde;batenr_favorabilite_solaire_thermique',
    'bg-other;;;;;;;1',
  ]),
  csv('electricity.csv', [
    'batiment_groupe_id;millesime;nb_pdl_res;conso_res',
    'bg-other;2024;10;5000',
  ]),
  csv('urbanism.csv', [URBANISM_HEADER, ...urbanism]),
  csv('rpls.csv', ['batiment_groupe_id;accessible_pmr;nb_log', 'bg-other;1;4']),
  csv('heat-network.csv', [
    'batiment_groupe_id;id_reseau;id_reseau_bdnb;code_departement_insee;reseau_en_construction;perimetre_developpement_prioritaire;indicateur_distance_au_reseau',
    'bg-other;;rcu_1;"31";0;0;inferieure à 100m',
  ]),
];

async function extracted(urbanism: readonly string[]) {
  const [output] = bdnb.outputs(files(urbanism));
  if (output?.warnings === undefined) {
    throw new Error('No building_characteristics');
  }
  const { query, warnings } = output;
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT rnb_id, is_historic_monument, in_monument_surroundings, has_plan_heritage, historic_monument_name, historic_monument_distance FROM (${query})`,
    );
    return {
      rows: reader.getRowObjectsJson(),
      warnings: await warningMessages(connection, warnings),
    };
  });
}

const heritage = (
  index: number,
  [isMonument, surroundings, planHeritage]: readonly (boolean | null)[],
  name: string | null,
  distance: number | null,
) => ({
  rnb_id: BUILDINGS[index],
  is_historic_monument: isMonument,
  in_monument_surroundings: surroundings,
  has_plan_heritage: planHeritage,
  historic_monument_name: name,
  historic_monument_distance: distance,
});

describe('bdnb heritage', () => {
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'bdnb-heritage-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('stores the five heritage columns of the group of each building', async () => {
    const { rows, warnings } = await extracted([
      'bg-0;"31";1;0;1;merimee;Château de Thégra;0',
      'bg-1;"31";1;1;0;geoportail_urbanisme;  eglise   saint-roch ;88',
      'bg-2;"31";1;;0;geoportail_urbanisme;Immeuble;n/a',
      'bg-3;"31";0;1;;;  ;-4',
      'bg-4;"31";0;0;0;;;',
    ]);

    expect(rows).toEqual([
      heritage(0, [true, true, false], 'Château de Thégra', 0),
      heritage(1, [false, true, true], 'eglise saint-roch', 88),
      heritage(2, [false, true, null], 'Immeuble', null),
      heritage(3, [null, false, true], null, null),
      heritage(4, [false, false, false], null, null),
      heritage(5, [null, null, null], null, null),
    ]);
    expect(warnings).toEqual([]);
  });

  it('stores an unknown indication as null and reports it', async () => {
    const { rows, warnings } = await extracted([
      'bg-0;"31";oui;0; 1 ;merimee;Château de Thégra;12.6',
      'bg-1;"31";oui;2;0;;;',
      'bg-outside;"31";vrai;0;0;;;',
    ]);

    expect(rows.slice(0, 2)).toEqual([
      heritage(0, [true, null, false], 'Château de Thégra', 13),
      heritage(1, [false, null, null], null, null),
    ]);
    expect(warnings).toEqual([
      'bdnb: unknown contrainte_urbanisme_ac1 value "oui" (2 rows)',
      'bdnb: unknown zone_plu_bati_patrimonial value "2" (1 rows)',
    ]);
  });
});
