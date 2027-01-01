import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { warningMessages } from '../extract.ts';
import { bdnb } from './bdnb.ts';

const PILOT_BUILDING = '11426NWYVZA5';
const OTHER_PILOT_BUILDING = '11976C56CNEJ';

let directory = '';

function csv(name: string, lines: readonly string[]): string {
  const file = join(directory, name);
  writeFileSync(file, `${lines.join('\n')}\n`);
  return file;
}

const RENOVATION_HEADER =
  'batiment_groupe_id;batenr_eligibilite_gmi_nappe_200;batenr_potentiel_geothermique_nappe;batenr_potentiel_implantation_puits_nappe;batenr_eligibilite_gmi_sonde_200;batenr_favorabilite_geothermie_nappe;batenr_favorabilite_geothermie_sonde;batenr_favorabilite_solaire_thermique';

async function extracted() {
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
    csv('renovation.csv', [
      RENOVATION_HEADER,
      'bg-large;non éligible;fort;oui;éligible avec avis expert;0;1;1',
      'bg-small;éligible;inconnu;1;éligible;1;1;1',
      'bg-outside;éligible;hors liste;1;éligible;1;1;1',
    ]),
    csv('electricity.csv', [
      'batiment_groupe_id;code_departement_insee;millesime;nb_pdl_res;nb_pdl_pro;conso_res;conso_pro',
      'bg-large;"31";"2018";10.000;2.000;3000.000;90000.000',
      'bg-large;"31";"2019";9.900;0.000;29700.000;0.000',
      'bg-large;"31";"2020";10.500;0.000;157500.000;0.000',
      'bg-large;"31";"2021";10.000;0.000;2999.000;0.000',
      'bg-large;"31";"2022";10.000;0.000;150001.000;0.000',
      'bg-large;"31";"2023";;0.000;5000.000;0.000',
      'bg-large;"31";"2024";12.000;0.000;n/a;0.000',
      'bg-large;"31";;12.000;0.000;24000.000;0.000',
      'bg-outside;"31";"2020";20.000;0.000;40000.000;0.000',
      'bg-alone;"31";"2024";26.000;0.000;42779.500;0.000',
    ]),
    csv('urbanism.csv', [
      'batiment_groupe_id;code_departement_insee;contrainte_urbanisme_ac1;zone_plu_bati_patrimonial;monument_historique;source_monument_historique;denomination_monument_historique;distance_monument_historique',
      'bg-large;"31";1;1;0;geoportail_urbanisme;château;63',
    ]),
    csv('rpls.csv', [
      'batiment_groupe_id;code_departement_insee;accessible_pmr;nb_log',
      'bg-large;"31";1;24',
    ]),
    csv('heat-network.csv', [
      'batiment_groupe_id;id_reseau;id_reseau_bdnb;code_departement_insee;reseau_en_construction;perimetre_developpement_prioritaire;indicateur_distance_au_reseau',
      'bg-large;3114C;rcu_169;"31";0;1;raccordé au reseau de chaleur',
    ]),
  ];
  const [output, electricity] = bdnb.outputs(files);
  if (output?.warnings === undefined || electricity === undefined) {
    throw new Error('No building_characteristics');
  }
  const { query, warnings } = output;
  return withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(query);
    const electricityReader = await connection.runAndReadAll(electricity.query);
    return {
      rows: reader.getRowObjectsJson(),
      electricity: electricityReader.getRowObjectsJson(),
      warnings: await warningMessages(connection, warnings),
    };
  });
}

const characteristics = async () => (await extracted()).rows;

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
        solar_thermal_favourable: true,
        probe_geothermal_favourable: true,
        probe_minor_geothermal: 'expertOpinion',
        aquifer_geothermal_favourable: false,
        aquifer_minor_geothermal: 'ineligible',
        aquifer_geothermal_potential: 'high',
        aquifer_well_space: null,
        is_historic_monument: false,
        in_monument_surroundings: true,
        has_plan_heritage: true,
        historic_monument_name: 'château',
        historic_monument_distance: 63,
        social_dwelling_count: 24,
        has_accessible_social_dwelling: true,
        heat_network_distance: 'connected',
        heat_network_planned: false,
        in_heat_network_priority_area: true,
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
        solar_thermal_favourable: null,
        probe_geothermal_favourable: null,
        probe_minor_geothermal: null,
        aquifer_geothermal_favourable: null,
        aquifer_minor_geothermal: null,
        aquifer_geothermal_potential: null,
        aquifer_well_space: null,
        is_historic_monument: null,
        in_monument_surroundings: null,
        has_plan_heritage: null,
        historic_monument_name: null,
        historic_monument_distance: null,
        social_dwelling_count: null,
        has_accessible_social_dwelling: null,
        heat_network_distance: null,
        heat_network_planned: null,
        in_heat_network_priority_area: null,
      },
    ]);
  });

  it('reports the unknown renovation values of the groups it keeps', async () => {
    directory = mkdtempSync(join(tmpdir(), 'bdnb-'));

    expect((await extracted()).warnings).toEqual([
      'bdnb: unknown batenr_potentiel_implantation_puits_nappe value "oui" (1 rows)',
    ]);
  });

  it('keeps the residential electricity of the groups it keeps, from 10 meters and within the bounds', async () => {
    directory = mkdtempSync(join(tmpdir(), 'bdnb-'));

    expect((await extracted()).electricity).toEqual([
      {
        group_id: 'bg-alone',
        year: 2024,
        meter_count: 26,
        consumption: 42779.5,
      },
      { group_id: 'bg-large', year: 2018, meter_count: 10, consumption: 3000 },
      {
        group_id: 'bg-large',
        year: 2020,
        meter_count: 10.5,
        consumption: 157500,
      },
    ]);
  });
});
