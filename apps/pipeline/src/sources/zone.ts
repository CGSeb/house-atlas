import { parquetFile } from '../manifest.ts';
import { sqlString } from '../sql.ts';

export const SERVICE_RADIUS_METERS = 5000;

const EARTH_RADIUS_METERS = 6_371_008.7714;
const LATITUDE_MARGIN = 0.05;
const LONGITUDE_MARGIN = 0.1;

interface Position {
  lon: string;
  lat: string;
}

export function sphereDistance(from: Position, to: Position): string {
  const half = (a: string, b: string): string =>
    `pow(sin(radians(${b} - ${a}) / 2), 2)`;
  return `(2 * ${EARTH_RADIUS_METERS} * asin(sqrt(${half(from.lat, to.lat)} + cos(radians(${from.lat})) * cos(radians(${to.lat})) * ${half(from.lon, to.lon)})))`;
}

export function nearAnAddress(place: Position): string {
  const near: Position = { lon: 'near.lon', lat: 'near.lat' };
  return `EXISTS (
    SELECT 1 FROM read_parquet(${sqlString(parquetFile('address'))}) near
    WHERE near.lat BETWEEN ${place.lat} - ${LATITUDE_MARGIN} AND ${place.lat} + ${LATITUDE_MARGIN}
      AND near.lon BETWEEN ${place.lon} - ${LONGITUDE_MARGIN} AND ${place.lon} + ${LONGITUDE_MARGIN}
      AND ${sphereDistance(near, place)} < ${SERVICE_RADIUS_METERS}
  )`;
}

export function titleCase(column: string): string {
  return `array_to_string(list_transform(string_split(lower(${column}), ' '), lambda word: array_to_string(list_transform(string_split(word, '-'), lambda part: upper(part[1]) || part[2:]), '-')), ' ')`;
}
