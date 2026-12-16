import { join } from 'node:path';
import { COMMUNE_CODES, DEPARTMENT } from '../config.ts';
import { fetchBytes } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlList, sqlString } from '../sql.ts';
import type { Source } from './source.ts';

const URL = `https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/adresses-${DEPARTMENT}.csv.gz`;

/** Some communes publish 15 characters, with a zero between the department and the commune. */
const MALFORMED_PARCEL_ID = '^(\\d{2})0(\\d{3})(\\w{9})$';

export const ban: Source = {
  id: 'ban',
  origin: URL,
  download: async (directory) => {
    const file = join(directory, `adresses-${DEPARTMENT}.csv.gz`);
    await keepRawFile(file, () => fetchBytes(URL));
    return [file];
  },
  outputs: ([file = '']) => [
    {
      table: 'address',
      query: `
        WITH position AS (
          SELECT id, code_insee AS commune_code,
            nullif(trim(concat_ws(' ', numero, rep)), '') AS number,
            nom_voie AS street, code_postal AS postcode, nom_commune AS city,
            lon::DOUBLE AS lon, lat::DOUBLE AS lat,
            list_transform(
              list_filter(string_split(coalesce(cad_parcelles, ''), '|'), lambda p: p <> ''),
              lambda p: regexp_replace(p, ${sqlString(MALFORMED_PARCEL_ID)}, '\\1\\2\\3')
            ) AS parcel_ids,
            row_number() OVER () AS line
          FROM read_csv(${sqlString(file)}, delim = ';', header = true, all_varchar = true)
          WHERE list_contains(${sqlList(COMMUNE_CODES)}, code_insee)
        )
        SELECT id, commune_code, number, street, postcode, city, lon, lat,
          list_sort(list_distinct(flatten(list(parcel_ids) OVER (PARTITION BY id)))) AS parcel_ids
        FROM position
        QUALIFY row_number() OVER (PARTITION BY id ORDER BY line) = 1
        ORDER BY id`,
    },
  ],
};
