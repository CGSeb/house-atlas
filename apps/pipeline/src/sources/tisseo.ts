import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { fetchBytes } from '../http.ts';
import { keepRawFile } from '../raw-files.ts';
import { sqlString } from '../sql.ts';
import type { Source } from './source.ts';
import { nearAnAddress } from './zone.ts';

const URL =
  'https://www.data.gouv.fr/api/1/datasets/r/64318177-f5b5-4144-a6be-2d0f22d26c77';

const MEMBERS = ['stops.txt', 'routes.txt', 'trips.txt', 'stop_times.txt'];

const MODES = `CASE route_type
  WHEN '1' THEN 'metro' WHEN '0' THEN 'tram' WHEN '6' THEN 'cableCar' WHEN '3' THEN 'bus'
END`;
const MODE_RANK = `CASE route_type WHEN '1' THEN 1 WHEN '0' THEN 2 WHEN '6' THEN 3 ELSE 4 END`;

async function extractMembers(
  directory: string,
  zipFile: string,
): Promise<string[]> {
  const files: string[] = [];
  for (const member of MEMBERS) {
    const file = join(directory, member);
    await keepRawFile(file, () => {
      const content = unzipSync(readFileSync(zipFile), {
        filter: ({ name }) => name === member,
      })[member];
      if (content === undefined) {
        throw new Error(`The Tisséo GTFS has no ${member}`);
      }
      return Promise.resolve(Buffer.from(content));
    });
    files.push(file);
  }
  return files;
}

const csv = (file: string): string =>
  `read_csv(${sqlString(file)}, header = true, all_varchar = true)`;

export const tisseo: Source = {
  id: 'tisseo',
  origin: URL,
  download: async (directory) => {
    const zipFile = join(directory, 'tisseo-gtfs.zip');
    await keepRawFile(zipFile, () => fetchBytes(URL));
    return extractMembers(directory, zipFile);
  },
  outputs: ([stops = '', routes = '', trips = '', stopTimes = '']) => [
    {
      table: 'transit_stop',
      query: `
        WITH area AS (
          SELECT stop_id AS id, stop_name AS name,
            stop_lon::DOUBLE AS lon, stop_lat::DOUBLE AS lat
          FROM ${csv(stops)}
          WHERE location_type = '1'
        ),
        nearby AS (
          SELECT * FROM area WHERE ${nearAnAddress({ lon: 'area.lon', lat: 'area.lat' })}
        ),
        platform AS (
          SELECT p.stop_id, p.parent_station AS area_id
          FROM ${csv(stops)} p JOIN nearby ON nearby.id = p.parent_station
        ),
        served AS (
          SELECT DISTINCT platform.area_id, ${MODES} AS mode, ${MODE_RANK} AS rank,
            route_short_name AS line
          FROM ${csv(stopTimes)} st
          JOIN platform ON platform.stop_id = st.stop_id
          JOIN ${csv(trips)} t ON t.trip_id = st.trip_id
          JOIN ${csv(routes)} r ON r.route_id = t.route_id
          WHERE route_type IN ('0', '1', '3', '6')
        )
        SELECT nearby.id, nearby.name, nearby.lon, nearby.lat,
          list({'mode': mode, 'name': line} ORDER BY rank,
            regexp_extract(line, '^\\D*'),
            TRY_CAST(regexp_extract(line, '\\d+') AS INTEGER) NULLS FIRST,
            line) AS lines
        FROM nearby JOIN served ON served.area_id = nearby.id
        GROUP BY nearby.id, nearby.name, nearby.lon, nearby.lat
        ORDER BY nearby.id`,
    },
  ],
};
