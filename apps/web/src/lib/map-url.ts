import { FILTER_URL_PARAMS } from '@/lib/map-filters';

export const MAP_PATH = '/carte';

export const NEIGHBOURHOOD_URL_PARAM = 'quartier';

export const COMMUNE_URL_PARAM = 'commune';

type ZoneUrlParam = typeof NEIGHBOURHOOD_URL_PARAM | typeof COMMUNE_URL_PARAM;

const MAP_SEARCH_PARAMS = [NEIGHBOURHOOD_URL_PARAM, ...FILTER_URL_PARAMS];

const MAP_POSITION = /^#\d+(\.\d+)?(\/-?\d+(\.\d+)?){2,4}$/;

export function legacyMapUrl({
  search,
  hash,
}: Pick<Location, 'search' | 'hash'>): `${typeof MAP_PATH}${string}` | null {
  const params = new URLSearchParams(search);
  const isMapLink =
    MAP_POSITION.test(hash) ||
    MAP_SEARCH_PARAMS.some((param) => params.has(param));
  return isMapLink ? `${MAP_PATH}${search}${hash}` : null;
}

const otherZoneParam = (param: ZoneUrlParam): ZoneUrlParam =>
  param === NEIGHBOURHOOD_URL_PARAM
    ? COMMUNE_URL_PARAM
    : NEIGHBOURHOOD_URL_PARAM;

export function zoneCodeInUrl(param: ZoneUrlParam): string | null {
  return new URLSearchParams(window.location.search).get(param);
}

export function writeZoneInUrl(param: ZoneUrlParam, code: string | null): void {
  const other = otherZoneParam(param);
  const url = new URL(window.location.href);
  const unchanged =
    url.searchParams.get(param) === code &&
    (code === null || !url.searchParams.has(other));
  if (unchanged) return;
  if (code === null) {
    url.searchParams.delete(param);
  } else {
    url.searchParams.set(param, code);
    url.searchParams.delete(other);
  }
  window.history.replaceState(null, '', url);
}

export const THREE_D_PITCH = 50;

const SHEET_MAP_ZOOM = 18;

export function mapHrefAt({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}): `${typeof MAP_PATH}#${string}` {
  return `${MAP_PATH}#${SHEET_MAP_ZOOM}/${latitude}/${longitude}/0/${THREE_D_PITCH}`;
}
