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

const HEAT_NETWORK_HEADER =
  'batiment_groupe_id;id_reseau;id_reseau_bdnb;code_departement_insee;reseau_en_construction;perimetre_developpement_prioritaire;indicateur_distance_au_reseau';

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${lines.join('\n')}\n`);
  return file;
}

const files = (heatNetwork: readonly string[]): string[] => [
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
  csv('urbanism.csv', [
    'batiment_groupe_id;contrainte_urbanisme_ac1;zone_plu_bati_patrimonial;monument_historique;denomination_monument_historique;distance_monument_historique',
    'bg-other;0;0;0;;',
  ]),
  csv('rpls.csv', ['batiment_groupe_id;accessible_pmr;nb_log', 'bg-other;1;4']),
  csv('heat-network.csv', [HEAT_NETWORK_HEADER, ...heatNetwork]),
];

async function extracted(heatNetwork: readonly string[]) {
  const [output] = bdnb.outputs(files(heatNetwork));
  if (output?.warnings === undefined) {
    throw new Error('No building_characteristics');
  }
  const { query, warnings } = output;
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT rnb_id, heat_network_distance, heat_network_planned, in_heat_network_priority_area FROM (${query})`,
    );
    return {
      rows: reader.getRowObjectsJson(),
      warnings: await warningMessages(connection, warnings),
    };
  });
}

const heatNetwork = (
  index: number,
  distance: string | null,
  planned: boolean | null,
  priorityArea: boolean | null,
) => ({
  rnb_id: BUILDINGS[index],
  heat_network_distance: distance,
  heat_network_planned: planned,
  in_heat_network_priority_area: priorityArea,
});

describe('bdnb heat network', () => {
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'bdnb-heat-network-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('stores the five distances, the empty one and both flags of the group of each building', async () => {
    const { rows, warnings } = await extracted([
      'bg-0;3114C;rcu_169;"31";0;0;raccordé au reseau de chaleur',
      'bg-1;3114C;rcu_169;"31";1;1; inferieure à 100m ',
      'bg-2;3114C;rcu_169;"31";;;entre 100 et 200m',
      'bg-3;;rcu_prev_47;"31";1;0;entre 200 et 400m',
      'bg-4;3114C;rcu_169;"31";0;1;supérieur à 400m',
      'bg-5;;rcu_prev_47;"31";1;0;',
    ]);

    expect(rows).toEqual([
      heatNetwork(0, 'connected', false, false),
      heatNetwork(1, 'under100m', true, true),
      heatNetwork(2, 'from100To200m', null, null),
      heatNetwork(3, 'from200To400m', true, false),
      heatNetwork(4, 'over400m', false, true),
      heatNetwork(5, null, true, false),
    ]);
    expect(warnings).toEqual([]);
  });

  it('leaves a cold network and a group absent from the table empty, without warning', async () => {
    const { rows, warnings } = await extracted([
      'bg-0;3114F;rfu_12;"31";0;1;inferieure à 100m',
      'bg-1; 3114F ; rfu_13 ;"31";oui;2;tout près',
    ]);

    expect(rows).toEqual(
      BUILDINGS.map((_, index) => heatNetwork(index, null, null, null)),
    );
    expect(warnings).toEqual([]);
  });

  it('stores an unknown value as empty and reports it', async () => {
    const { rows, warnings } = await extracted([
      'bg-0;3114C;rcu_169;"31";0;0;Inferieure à 100m',
      'bg-1;3114C;rcu_169;"31";oui;0;inférieure à 100m',
      'bg-2;3114C;rcu_169;"31";0;2;entre 100 et 200m',
      'bg-outside;3114C;rcu_169;"31";oui;0;loin',
    ]);

    expect(rows.slice(0, 3)).toEqual([
      heatNetwork(0, null, false, false),
      heatNetwork(1, null, null, false),
      heatNetwork(2, 'from100To200m', false, null),
    ]);
    expect(warnings).toEqual([
      'bdnb: unknown indicateur_distance_au_reseau value "Inferieure à 100m" (1 rows)',
      'bdnb: unknown indicateur_distance_au_reseau value "inférieure à 100m" (1 rows)',
      'bdnb: unknown perimetre_developpement_prioritaire value "2" (1 rows)',
      'bdnb: unknown reseau_en_construction value "oui" (1 rows)',
    ]);
  });
});
