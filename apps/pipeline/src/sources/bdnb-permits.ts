import { COMMUNE_CODES } from '../config.ts';
import { sqlList, sqlString } from '../sql.ts';
import {
  type Nomenclature,
  coded,
  trimmed,
  unknownValuesQuery,
} from './nomenclature.ts';
import type { SourceOutput } from './source.ts';

const KIND: Nomenclature = {
  codes: {
    PC: 'building',
    DP: 'priorDeclaration',
    PD: 'demolition',
    PA: 'development',
  },
  blanks: [],
  unknown: null,
};

const NATURE: Nomenclature = {
  codes: {
    'nouvelle construction': 'newConstruction',
    'extension de surface sans transformation': 'extension',
    'transformation sans extension ni diminution de surface (inclut les changements de destination, réhabilitations, scissions/regroupements de logements ...)':
      'transformation',
    'transformation avec extension de surface': 'transformationWithExtension',
    'transformation avec diminution de surface': 'transformationWithReduction',
    'diminution de surface sans transformation': 'reduction',
    'travaux sur construction existante': 'worksOnExisting',
  },
  blanks: [],
  unknown: null,
};

const PROGRESS: Nomenclature = {
  codes: { Autorisé: 'authorized', Commencé: 'started', Terminé: 'completed' },
  blanks: [],
  unknown: null,
};

const PARCEL_MATCHES = ['parcelle', 'parcelle + adresse'].map(sqlString);
const ADDRESS_MATCH = sqlString('adresse');

const SITADEL_COLUMNS = [
  'type_numero_dau',
  'date_reelle_autorisation',
  'nature_projet',
  'nb_log_tot_crees',
  's_hab_creee',
  's_loc_creee',
  'etat_avancement_projet',
];

const match = trimmed('type_appariement');
const parcelId = trimmed('parcelle_id');

const keptLinks = (relations: string): string => `
  SELECT ${parcelId} AS parcel_id, ${trimmed('type_numero_dau')} AS permit_number,
    CASE WHEN bool_or(${match} IN (${PARCEL_MATCHES.join(', ')})) THEN 'parcel'
      ELSE 'address' END AS link
  FROM ${relations}
  WHERE list_contains(${sqlList(COMMUNE_CODES)}, left(${parcelId}, 5))
    AND (${match} IN (${PARCEL_MATCHES.join(', ')})
      OR (${match} = ${ADDRESS_MATCH} AND ${trimmed('dau_monoparcelle')} = '1'))
  GROUP BY ALL`;

const keptRows = (relations: string, permits: string): string => `
  SELECT l.*, left(l.permit_number, 2) AS type_numero_dau,
    s.date_reelle_autorisation, s.nature_projet, s.nb_log_tot_crees,
    s.s_hab_creee, s.s_loc_creee, s.etat_avancement_projet
  FROM (${keptLinks(relations)}) l
  JOIN (SELECT ${SITADEL_COLUMNS.join(', ')} FROM ${permits}) s
    ON ${trimmed('s.type_numero_dau')} = l.permit_number`;

const knownKind = (rows: string): string => `
  SELECT * FROM (${rows}) k
  WHERE ${coded('k.type_numero_dau', KIND)} IS NOT NULL`;

const rounded = (column: string): string => {
  const value = `TRY_CAST(${trimmed(column)} AS DOUBLE)`;
  return `nullif(TRY_CAST(CASE WHEN ${value} > 0 THEN floor(${value} + 0.5) END AS INTEGER), 0)`;
};

const permitRows = (rows: string): string => `
  SELECT parcel_id, permit_number,
    ${coded('type_numero_dau', KIND)} AS kind,
    CAST(try_strptime(${trimmed('date_reelle_autorisation')}, '%Y/%m/%d') AS DATE) AS authorized_on,
    ${coded('nature_projet', NATURE)} AS nature,
    ${rounded('nb_log_tot_crees')} AS created_dwelling_count,
    ${rounded('s_hab_creee')} AS created_housing_area,
    ${rounded('s_loc_creee')} AS created_premises_area,
    ${coded('etat_avancement_projet', PROGRESS)} AS progress,
    link
  FROM (${knownKind(rows)})
  ORDER BY parcel_id, permit_number`;

const permitWarnings = (rows: string): string => `
  SELECT message FROM (
    SELECT message FROM (${unknownValuesQuery('bdnb', rows, { type_numero_dau: KIND })})
    UNION ALL
    SELECT message FROM (${unknownValuesQuery('bdnb', knownKind(rows), {
      nature_projet: NATURE,
      etat_avancement_projet: PROGRESS,
    })})
  ) ORDER BY message`;

export function permitsOutput(
  relations: string,
  permits: string,
): SourceOutput {
  const rows = keptRows(relations, permits);
  return {
    table: 'parcel_permit',
    query: permitRows(rows),
    warnings: permitWarnings(rows),
  };
}
