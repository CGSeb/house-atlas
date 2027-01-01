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

const RENOVATION_HEADER =
  'batiment_groupe_id;batenr_eligibilite_gmi_nappe_200;batenr_potentiel_geothermique_nappe;batenr_potentiel_implantation_puits_nappe;batenr_eligibilite_gmi_sonde_200;batenr_favorabilite_geothermie_nappe;batenr_favorabilite_geothermie_sonde;batenr_favorabilite_solaire_thermique';

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${lines.join('\n')}\n`);
  return file;
}

const files = (rpls: readonly string[]): string[] => [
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
    'bg-0;4;1990;Résidentiel collectif;;;30',
  ]),
  csv('rnc.csv', ['batiment_groupe_id;numero_immat_principal', 'bg-other;A']),
  csv('renovation.csv', [RENOVATION_HEADER, 'bg-0;;;oui;;;;1']),
  csv('electricity.csv', [
    'batiment_groupe_id;millesime;nb_pdl_res;conso_res',
    'bg-other;2024;10;5000',
  ]),
  csv('urbanism.csv', [
    'batiment_groupe_id;contrainte_urbanisme_ac1;zone_plu_bati_patrimonial;monument_historique;denomination_monument_historique;distance_monument_historique',
    'bg-other;0;0;0;;',
  ]),
  csv('rpls.csv', [
    'batiment_groupe_id;code_departement_insee;rpls_open;classe_ener_principale;accessible_pmr;dans_qpv;nb_log;type_construction',
    ...rpls,
  ]),
  csv('heat-network.csv', [
    'batiment_groupe_id;id_reseau;id_reseau_bdnb;code_departement_insee;reseau_en_construction;perimetre_developpement_prioritaire;indicateur_distance_au_reseau',
    'bg-other;;rcu_1;"31";0;0;inferieure à 100m',
  ]),
];

async function extracted(rpls: readonly string[]) {
  const [output] = bdnb.outputs(files(rpls));
  if (output?.warnings === undefined) {
    throw new Error('No building_characteristics');
  }
  const { query, warnings } = output;
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT rnb_id, dwelling_count, social_dwelling_count, has_accessible_social_dwelling FROM (${query})`,
    );
    return {
      rows: reader.getRowObjectsJson(),
      warnings: await warningMessages(connection, warnings),
    };
  });
}

const socialHousing = (
  index: number,
  count: number | null,
  accessible: boolean | null,
) => ({
  rnb_id: BUILDINGS[index],
  dwelling_count: index === 0 ? 30 : null,
  social_dwelling_count: count,
  has_accessible_social_dwelling: accessible,
});

describe('bdnb social housing', () => {
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'bdnb-social-housing-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('keeps groups of at least 2 social dwellings, rounded half up', async () => {
    const { rows } = await extracted([
      'bg-0;"31";1;C;1;0;2;"[ ""Collectif"" ]"',
      'bg-1;"31";1;C;1;0;1;"[ ""Individuel"" ]"',
      'bg-2;"31";1;C;1;0;1.7;"[ ""Individuel"" ]"',
      'bg-3;"31";1;C;0;0;47.6;"[ ""Collectif"" ]"',
      'bg-4;"31";1;C;1;1;2.5;"[ ""Collectif"" ]"',
    ]);

    expect(rows).toEqual([
      socialHousing(0, 2, true),
      socialHousing(1, null, null),
      socialHousing(2, null, null),
      socialHousing(3, 48, false),
      socialHousing(4, 3, true),
      socialHousing(5, null, null),
    ]);
  });

  it('stores an empty or unreadable value as null', async () => {
    const { rows, warnings } = await extracted([
      'bg-0;"31";1;C;;0;12;',
      'bg-1;"31";1;C;1;0;n/a;',
      'bg-2;"31";1;C;1;0;;',
      'bg-3;"31";1;C; 1 ;0; 5 ;',
    ]);

    expect(rows.slice(0, 4)).toEqual([
      socialHousing(0, 12, null),
      socialHousing(1, null, null),
      socialHousing(2, null, null),
      socialHousing(3, 5, true),
    ]);
    expect(warnings).toEqual([
      'bdnb: unknown batenr_potentiel_implantation_puits_nappe value "oui" (1 rows)',
    ]);
  });

  it('stores an unknown accessibility of a kept group as null and reports it', async () => {
    const { rows, warnings } = await extracted([
      'bg-0;"31";1;C;oui;0;12;',
      'bg-1;"31";1;C; oui ;0;3;',
      'bg-2;"31";1;C;2;0;4;',
      'bg-3;"31";1;C;oui;0;1;',
      'bg-outside;"31";1;C;oui;0;8;',
    ]);

    expect(rows.slice(0, 4)).toEqual([
      socialHousing(0, 12, null),
      socialHousing(1, 3, null),
      socialHousing(2, 4, null),
      socialHousing(3, null, null),
    ]);
    expect(warnings).toEqual([
      'bdnb: unknown accessible_pmr value "2" (1 rows)',
      'bdnb: unknown accessible_pmr value "oui" (2 rows)',
      'bdnb: unknown batenr_potentiel_implantation_puits_nappe value "oui" (1 rows)',
    ]);
  });
});
