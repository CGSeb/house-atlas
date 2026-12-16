import { FILTER_URL_PARAMS } from '@/lib/map-filters';

export const MAP_PATH = '/carte';

export const NEIGHBOURHOOD_URL_PARAM = 'quartier';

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
