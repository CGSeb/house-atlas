import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { DEPARTMENT } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { parquetFile } from '../manifest.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlString } from '../sql.ts';
import {
  heatNetworkRows,
  heatNetworkSelect,
  heatNetworkWarnings,
} from './bdnb-heat-network.ts';
import { heritageSelect, heritageWarnings } from './bdnb-heritage.ts';
import { heatIslandOutput } from './bdnb-heat-island.ts';
import { permitsOutput } from './bdnb-permits.ts';
import { renewableSelect, renewableWarnings } from './bdnb-renewable.ts';
import {
  keptSocialHousing,
  socialHousingSelect,
  socialHousingWarnings,
} from './bdnb-social-housing.ts';
import type { Source } from './source.ts';

const VINTAGE = '2026-02-b';
const URL = `https://open-data.s3.fr-par.scw.cloud/bdnb_millesime_${VINTAGE}/millesime_${VINTAGE}_dep${DEPARTMENT}/open_data_millesime_${VINTAGE}_dep${DEPARTMENT}_csv.zip`;

const TABLES = [
  'rel_batiment_construction_rnb',
  'batiment_construction',
  'batiment_groupe_ffo_bat',
  'batiment_groupe_rnc',
  'batiment_groupe_contrainte_opportunite_renovation',
  'batiment_groupe_dle_elec_multimillesime',
  'batiment_groupe_urbanisme',
  'batiment_groupe_rpls',
  'batiment_groupe_indicateur_reseau_chaud_froid',
  'sitadel',
  'rel_parcelle_sitadel',
  'grand_iris_icu_sat4bdnb',
] as const;

const readCsv = (file: string): string =>
  `read_csv(${sqlString(file)}, delim = ';', quote = '"', header = true, all_varchar = true)`;

const positive = (column: string, type: string): string =>
  `nullif(TRY_CAST(TRY_CAST(${column} AS DOUBLE) AS ${type}), 0)`;

const buildingGroups = ([
  links = '',
  constructions = '',
]: readonly string[]): string => `
  WITH construction AS (
    SELECT batiment_construction_id, batiment_groupe_id AS group_id,
      TRY_CAST(s_geom_cstr AS DOUBLE) AS area,
      CASE WHEN fictive_hauteur_cstr = '1' THEN NULL
        ELSE ${positive('hauteur', 'DOUBLE')} END AS height
    FROM ${readCsv(constructions)}
  ),
  link AS (
    SELECT l.rnb_id, c.group_id, c.area, c.height
    FROM ${readCsv(links)} l JOIN construction c USING (batiment_construction_id)
  ),
  group_size AS (
    SELECT group_id, count(DISTINCT rnb_id)::INTEGER AS building_count
    FROM link GROUP BY group_id
  ),
  building AS (
    SELECT rnb_id, arg_max(group_id, coalesce(area, 0)) AS group_id,
      max(height) AS height
    FROM link
    WHERE rnb_id IN (
      SELECT rnb_id FROM read_parquet(${sqlString(parquetFile('building'))})
    )
    GROUP BY rnb_id
  )`;

const buildingCharacteristics = (files: readonly string[]): string => {
  const [, , landFiles = '', condominiums = '', renovation = ''] = files;
  const heritage = files[6] ?? '';
  const socialHousing = files[7] ?? '';
  const heatNetwork = files[8] ?? '';
  return `${buildingGroups(files)}
  SELECT b.rnb_id, b.group_id, s.building_count AS group_building_count,
    nullif(f.usage_niveau_1_txt, '') AS usage,
    ${positive('f.annee_construction', 'INTEGER')} AS construction_year,
    nullif(f.mat_mur_txt, '') AS wall_materials,
    nullif(f.mat_toit_txt, '') AS roof_materials,
    ${positive('f.nb_niveau', 'INTEGER')} AS level_count,
    TRY_CAST(f.nb_log AS INTEGER) AS dwelling_count,
    b.height,
    nullif(r.numero_immat_principal, '') AS condominium_id,
    ${renewableSelect('o')},
    ${heritageSelect('u')},
    ${socialHousingSelect('p')},
    ${heatNetworkSelect('n')}
  FROM building b
  JOIN group_size s USING (group_id)
  LEFT JOIN ${readCsv(landFiles)} f ON f.batiment_groupe_id = b.group_id
  LEFT JOIN ${readCsv(condominiums)} r ON r.batiment_groupe_id = b.group_id
  LEFT JOIN ${readCsv(renovation)} o ON o.batiment_groupe_id = b.group_id
  LEFT JOIN ${readCsv(heritage)} u ON u.batiment_groupe_id = b.group_id
  LEFT JOIN ${readCsv(socialHousing)} p ON p.batiment_groupe_id = b.group_id
  LEFT JOIN (${heatNetworkRows(`SELECT * FROM ${readCsv(heatNetwork)}`)}) n
    ON n.batiment_groupe_id = b.group_id
  ORDER BY b.rnb_id`;
};

const groupRows = (
  files: readonly string[],
  table: string,
): string => `${buildingGroups(files)}
  SELECT * FROM ${readCsv(table)}
  WHERE batiment_groupe_id IN (SELECT group_id FROM building)`;

const keptSocialHousingRows = (files: readonly string[]): string => `
  SELECT * FROM (${groupRows(files, files[7] ?? '')}) p
  WHERE ${keptSocialHousing('p')}`;

const characteristicsWarnings = (files: readonly string[]): string => `
  SELECT message FROM (
    SELECT message FROM (${renewableWarnings(groupRows(files, files[4] ?? ''))})
    UNION ALL
    SELECT message FROM (${heritageWarnings(groupRows(files, files[6] ?? ''))})
    UNION ALL
    SELECT message FROM (${socialHousingWarnings(keptSocialHousingRows(files))})
    UNION ALL
    SELECT message FROM (${heatNetworkWarnings(groupRows(files, files[8] ?? ''))})
  ) ORDER BY message`;

const MIN_METERS = 10;
const MIN_PER_METER = 300;
const MAX_PER_METER = 15_000;

const electricityRows = (
  files: readonly string[],
): string => `${buildingGroups(files)},
  electricity AS (
    SELECT batiment_groupe_id AS group_id,
      TRY_CAST(TRY_CAST(millesime AS DOUBLE) AS INTEGER) AS year,
      TRY_CAST(nb_pdl_res AS DOUBLE) AS meter_count,
      TRY_CAST(conso_res AS DOUBLE) AS consumption
    FROM ${readCsv(files[5] ?? '')}
    WHERE batiment_groupe_id IN (SELECT group_id FROM building)
  )
  SELECT group_id, year, meter_count, consumption
  FROM electricity
  WHERE year IS NOT NULL
    AND meter_count >= ${MIN_METERS}
    AND consumption / meter_count BETWEEN ${MIN_PER_METER} AND ${MAX_PER_METER}
  ORDER BY group_id, year`;

function extractor(archivePath: string): (table: string) => Buffer {
  let entries: Record<string, Uint8Array> | undefined;
  return (table) => {
    entries ??= unzipSync(readFileSync(archivePath), {
      filter: ({ name }) =>
        TABLES.some((wanted) => name === `csv/${wanted}.csv`),
    });
    const content = entries[`csv/${table}.csv`];
    if (content === undefined) {
      throw new Error(`The BDNB archive has no ${table}.csv`);
    }
    return Buffer.from(content);
  };
}

export const bdnb: Source = {
  id: 'bdnb',
  origin: URL,
  download: async (directory) => {
    const archive = join(directory, `bdnb-${DEPARTMENT}.zip`);
    const extract = extractor(archive);
    const files: string[] = [];
    for (const table of TABLES) {
      const file = join(directory, `${table}.csv`);
      await keepRawFile(file, async () => {
        if (!(await keepRawFile(archive, () => fetchBytes(URL)))) {
          throw new Error(`${URL} does not exist`);
        }
        return extract(table);
      });
      files.push(file);
    }
    return files;
  },
  outputs: (files) => [
    {
      table: 'building_characteristics',
      query: buildingCharacteristics(files),
      warnings: characteristicsWarnings(files),
    },
    { table: 'building_electricity', query: electricityRows(files) },
    permitsOutput(readCsv(files[10] ?? ''), readCsv(files[9] ?? '')),
    heatIslandOutput(readCsv(files[11] ?? '')),
  ],
};
