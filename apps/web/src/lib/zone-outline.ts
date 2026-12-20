import { THREE_D_PITCH } from '@/lib/map-url';
import { NEIGHBOURHOOD_ZOOMS } from '@/lib/neighbourhood-map';

const NUMBER = /-?\d+(?:\.\d+)?/g;

const MARGIN_SHARE = 0.15;

const EARTH_RADIUS = 6378137;

const DEGREES_PER_RADIAN = 180 / Math.PI;

const WORLD_PIXELS_AT_ZOOM_0 = 512;

const FRAME_PIXELS = 280;

const ZOOM_STEPS_PER_LEVEL = 100;

interface ZoneExtent {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

type Box = [number, number, number, number];

export type ZoneBounds = [[number, number], [number, number]];

function zoneExtent(path: string): ZoneExtent | null {
  const numbers = (path.match(NUMBER) ?? []).map(Number);
  const xs = numbers.filter((_, index) => index % 2 === 0);
  const ys = numbers.filter((_, index) => index % 2 === 1);
  if (ys.length === 0) return null;
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

function zoneBox(path: string): Box | null {
  const extent = zoneExtent(path);
  if (extent === null) return null;
  const { minX, maxX, minY, maxY } = extent;
  const margin = Math.max(maxX - minX, maxY - minY, 1) * MARGIN_SHARE;
  return [
    Math.round(minX - margin),
    Math.round(minY - margin),
    Math.round(maxX - minX + 2 * margin),
    Math.round(maxY - minY + 2 * margin),
  ];
}

export const joinedPath = (zones: readonly { path: string }[]): string =>
  zones.map(({ path }) => path).join(' ');

export function zoneViewBox(path: string): string | null {
  return zoneBox(path)?.join(' ') ?? null;
}

const longitudeOf = (x: number): number =>
  (x / EARTH_RADIUS) * DEGREES_PER_RADIAN;

const latitudeOf = (y: number): number =>
  (2 * Math.atan(Math.exp(y / EARTH_RADIUS)) - Math.PI / 2) *
  DEGREES_PER_RADIAN;

export function zoneBounds(path: string): ZoneBounds | null {
  const box = zoneBox(path);
  if (box === null) return null;
  const [x, y, width, height] = box;
  return [
    [longitudeOf(x), latitudeOf(-(y + height))],
    [longitudeOf(x + width), latitudeOf(-y)],
  ];
}

interface ZoomRange {
  minzoom: number;
  maxzoom: number;
}

export function zoneMapPosition(
  path: string,
  { minzoom, maxzoom }: ZoomRange = NEIGHBOURHOOD_ZOOMS,
): string | null {
  const extent = zoneExtent(path);
  if (extent === null) return null;
  const { minX, maxX, minY, maxY } = extent;
  const span = Math.max(maxX - minX, maxY - minY, 1);
  const fittingZoom = Math.log2(
    (2 * Math.PI * EARTH_RADIUS * FRAME_PIXELS) /
      (WORLD_PIXELS_AT_ZOOM_0 * span),
  );
  const zoomSteps = Math.min(
    Math.max(
      Math.floor(fittingZoom * ZOOM_STEPS_PER_LEVEL),
      minzoom * ZOOM_STEPS_PER_LEVEL,
    ),
    maxzoom * ZOOM_STEPS_PER_LEVEL - 1,
  );
  const longitude = longitudeOf((minX + maxX) / 2);
  const latitude = latitudeOf(-(minY + maxY) / 2);
  return `${zoomSteps / ZOOM_STEPS_PER_LEVEL}/${latitude.toFixed(5)}/${longitude.toFixed(5)}/0/${THREE_D_PITCH}`;
}
