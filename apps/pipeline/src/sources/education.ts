import { join } from 'node:path';
import { z } from 'zod';
import { DEPARTMENT } from '../config.ts';
import { fetchJson } from '../http.ts';
import { keepRawFile, toNdjson } from '../raw-files.ts';
import { readNdjson } from '../sql.ts';
import type { Source } from './source.ts';
import { nearAnAddress } from './zone.ts';

const API =
  'https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-annuaire-education/exports/json';

const COLUMNS = {
  identifiant_de_l_etablissement: 'VARCHAR',
  nom_etablissement: 'VARCHAR',
  statut_public_prive: 'VARCHAR',
  type_contrat_prive: 'VARCHAR',
  code_nature: 'INTEGER',
  ecole_maternelle: 'INTEGER',
  ecole_elementaire: 'INTEGER',
  etat: 'VARCHAR',
  latitude: 'DOUBLE',
  longitude: 'DOUBLE',
};

const SchoolsSchema = z.array(z.record(z.string(), z.unknown()));

const SERVICES = `list_filter([
  CASE WHEN code_nature IN (101, 103) OR (code_nature IN (151, 153) AND ecole_maternelle = 1) THEN 'nurserySchool' END,
  CASE WHEN code_nature IN (151, 153) AND ecole_elementaire = 1 THEN 'elementarySchool' END,
  CASE WHEN code_nature = 340 THEN 'middleSchool' END,
  CASE WHEN code_nature IN (300, 301, 302, 306, 320) THEN 'highSchool' END
], lambda service: service IS NOT NULL)`;

const SECTOR = `CASE
  WHEN statut_public_prive = 'Public' THEN 'public'
  WHEN type_contrat_prive = 'HORS CONTRAT' THEN 'privateOutsideContract'
  ELSE 'privateUnderContract'
END`;

export const education: Source = {
  id: 'education',
  origin: API,
  download: async (directory) => {
    const file = join(directory, `annuaire-education-${DEPARTMENT}.ndjson`);
    await keepRawFile(file, async () => {
      const query = new URLSearchParams({
        where: `code_departement="${DEPARTMENT.padStart(3, '0')}"`,
        select: Object.keys(COLUMNS).join(','),
      });
      return toNdjson(await fetchJson(`${API}?${query}`, SchoolsSchema));
    });
    return [file];
  },
  outputs: ([file = '']) => [
    {
      table: 'school',
      query: `
        WITH school AS (
          SELECT identifiant_de_l_etablissement AS id,
            unnest(${SERVICES}) AS service,
            upper(nom_etablissement[1]) || nom_etablissement[2:] AS name,
            ${SECTOR} AS sector,
            longitude AS lon, latitude AS lat
          FROM ${readNdjson(file, COLUMNS)}
          WHERE etat = 'OUVERT' AND longitude IS NOT NULL AND latitude IS NOT NULL
        )
        SELECT * FROM school
        WHERE ${nearAnAddress({ lon: 'school.lon', lat: 'school.lat' })}
        QUALIFY row_number() OVER (PARTITION BY id, service ORDER BY length(name), name) = 1
        ORDER BY id, service`,
    },
  ],
};
