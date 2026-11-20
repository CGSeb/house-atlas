import { join } from 'node:path';
import { fetchBytes } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlString } from '../sql.ts';
import type { Source } from './source.ts';
import { nearAnAddress, titleCase } from './zone.ts';

const URL =
  'https://www.insee.fr/fr/statistiques/fichier/8217525/BPE25.parquet';

const SERVICES: Record<string, readonly string[]> = {
  nursery: ['D502', 'D509'],
  generalPractitioner: ['D265'],
  pharmacy: ['D307'],
  emergency: ['D106'],
  bakery: ['B207'],
  grocery: ['B201', 'B202', 'B105', 'B104'],
  postOffice: ['A206', 'A207', 'A208'],
  trainStation: ['E107', 'E108', 'E109'],
};

const serviceOf = Object.entries(SERVICES)
  .map(
    ([service, types]) =>
      `WHEN TYPEQU IN (${types.map(sqlString).join(', ')}) THEN ${sqlString(service)}`,
  )
  .join(' ');

export const bpe: Source = {
  id: 'bpe',
  origin: URL,
  download: async (directory) => {
    const file = join(directory, 'BPE25.parquet');
    await keepRawFile(file, () => fetchBytes(URL));
    return [file];
  },
  outputs: ([file = '']) => [
    {
      table: 'amenity',
      query: `
        WITH equipment AS (
          SELECT CASE ${serviceOf} END AS service, TYPEQU AS type, NOMRS AS name,
            LONGITUDE AS lon, LATITUDE AS lat
          FROM read_parquet(${sqlString(file)})
          WHERE LONGITUDE IS NOT NULL AND LATITUDE IS NOT NULL
        )
        SELECT type || '-' || row_number() OVER (PARTITION BY type ORDER BY lon, lat, name) AS id,
          service,
          CASE WHEN service = 'trainStation' THEN ${titleCase('name')} END AS name,
          lon, lat
        FROM equipment
        WHERE service IS NOT NULL AND ${nearAnAddress({ lon: 'equipment.lon', lat: 'equipment.lat' })}
        ORDER BY id`,
    },
  ],
};
