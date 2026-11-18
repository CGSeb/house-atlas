import { join } from 'node:path';
import { COMMUNE_CODES, DEPARTMENT } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlList } from '../sql.ts';
import type { Source } from './source.ts';

const BASE = 'https://files.data.gouv.fr/geo-dvf/latest/csv';
const YEARS = [2021, 2022, 2023, 2024, 2025];

/** Street addresses are left out: sales are only linked through their parcel (LPF art. R112 A-3). */
export const dvf: Source = {
  id: 'dvf',
  origin: BASE,
  download: async (directory) => {
    const files: string[] = [];
    for (const year of YEARS) {
      for (const code of COMMUNE_CODES) {
        const file = join(directory, `dvf-${year}-${code}.csv`);
        const url = `${BASE}/${year}/communes/${DEPARTMENT}/${code}.csv`;
        if (await keepRawFile(file, () => fetchBytes(url))) {
          files.push(file);
        }
      }
    }
    return files;
  },
  outputs: (files) => [
    {
      table: 'property_sale',
      query: `
        WITH sale AS (
          SELECT DISTINCT id_mutation AS mutation_id, date_mutation AS sold_on,
            nature_mutation AS nature,
            TRY_CAST(valeur_fonciere AS DOUBLE) AS price,
            code_commune AS commune_code, id_parcelle AS parcel_id,
            type_local AS property_type,
            TRY_CAST(surface_reelle_bati AS DOUBLE) AS built_area,
            TRY_CAST(nombre_pieces_principales AS DOUBLE)::INTEGER AS rooms,
            TRY_CAST(surface_terrain AS DOUBLE) AS land_area,
            TRY_CAST(longitude AS DOUBLE) AS lon,
            TRY_CAST(latitude AS DOUBLE) AS lat
          FROM read_csv(${sqlList(files)}, header = true, all_varchar = true, union_by_name = true)
        )
        SELECT mutation_id,
          (row_number() OVER (
            PARTITION BY mutation_id
            ORDER BY parcel_id, property_type, built_area, rooms, land_area, nature, price
          ))::INTEGER AS line,
          * EXCLUDE (mutation_id)
        FROM sale
        ORDER BY mutation_id, line`,
    },
  ],
};
