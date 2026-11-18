import { UsageError } from './cli.ts';

export interface MapView {
  zoom: number;
  lat: number;
  lon: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const TILE_SIZE = 512;

/** Reads the `#zoom/lat/lon` position MapLibre keeps in the page URL. */
export function parseMapView(url: string): MapView {
  const parts = new URL(url).hash.slice(1).split('/').map(Number);
  const [zoom, lat, lon, bearing = 0, pitch = 0] = parts;
  if (
    zoom === undefined ||
    lat === undefined ||
    lon === undefined ||
    parts.some(Number.isNaN)
  ) {
    throw new UsageError(`no map position in ${url}: open /#zoom/lat/lon`);
  }
  if (bearing !== 0 || pitch !== 0) {
    throw new UsageError('click-map needs a map that is not rotated or tilted');
  }
  return { zoom, lat, lon };
}

function worldPoint(lon: number, lat: number, zoom: number): [number, number] {
  const size = TILE_SIZE * 2 ** zoom;
  const latitude = (lat * Math.PI) / 180;
  const mercator = Math.log(Math.tan(Math.PI / 4 + latitude / 2));
  return [((lon + 180) / 360) * size, (0.5 - mercator / (2 * Math.PI)) * size];
}

/** Where a longitude and latitude appear on the page, for a map drawn in `box`. */
export function pagePoint(
  view: MapView,
  box: Box,
  { lon, lat }: { lon: number; lat: number },
): { x: number; y: number } {
  const [centerX, centerY] = worldPoint(view.lon, view.lat, view.zoom);
  const [pointX, pointY] = worldPoint(lon, lat, view.zoom);
  const x = box.x + box.width / 2 + pointX - centerX;
  const y = box.y + box.height / 2 + pointY - centerY;
  const visible =
    x >= box.x &&
    x <= box.x + box.width &&
    y >= box.y &&
    y <= box.y + box.height;
  if (!visible) {
    throw new UsageError(`${lon}, ${lat} is outside the visible map`);
  }
  return { x, y };
}
