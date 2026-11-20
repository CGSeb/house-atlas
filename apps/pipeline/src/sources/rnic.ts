import { join } from 'node:path';
import { fetchBytes } from '../http.ts';
import { parquetFile } from '../manifest.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlString } from '../sql.ts';
import type { Source } from './source.ts';

const URL =
  'https://static.data.gouv.fr/resources/registre-national-dimmatriculation-des-coproprietes/20260105-104918/fichier-t3-2025.csv';

const count = (column: string): string =>
  `TRY_CAST(TRY_CAST(${column} AS DOUBLE) AS INTEGER)`;

const condominiums = (registry: string): string => `
  SELECT numero_d_immatriculation AS id,
    nullif(trim(nom_d_usage_de_la_copropriete), '') AS name,
    ${count('nombre_total_de_lots')} AS lot_count,
    ${count('nombre_de_lots_a_usage_d_habitation')} AS dwelling_lot_count,
    ${count('nombre_de_lots_de_stationnement')} AS parking_lot_count,
    nullif(periode_de_construction, '') AS construction_period,
    nullif(type_de_syndic_benevole_professionnel_non_connu, '') AS manager_type,
    nullif(mandat_en_cours_dans_la_copropriete, '') AS mandate
  FROM read_csv(${sqlString(registry)}, delim = ',', quote = '"', header = true, all_varchar = true)
  WHERE numero_d_immatriculation IN (
    SELECT condominium_id
    FROM read_parquet(${sqlString(parquetFile('building_characteristics'))})
  )
  QUALIFY row_number() OVER (
    PARTITION BY numero_d_immatriculation ORDER BY date_de_la_derniere_maj DESC
  ) = 1
  ORDER BY id`;

export const rnic: Source = {
  id: 'rnic',
  origin: URL,
  download: async (directory) => {
    const file = join(directory, 'fichier-t3-2025.csv');
    if (!(await keepRawFile(file, () => fetchBytes(URL)))) {
      throw new Error(`${URL} does not exist`);
    }
    return [file];
  },
  outputs: ([registry = '']) => [
    { table: 'condominium', query: condominiums(registry) },
  ],
};
