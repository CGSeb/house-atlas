import { NEIGHBOURHOOD_ZOOMS } from '@/lib/neighbourhood-map';

const NUMBER = /-?\d+(?:\.\d+)?/g;

const MARGIN_SHARE = 0.15;

const EARTH_RADIUS = 6378137;

const WORLD_PIXELS_AT_ZOOM_0 = 512;

const FRAME_PIXELS = 280;

const ZOOM_STEPS_PER_LEVEL = 100;

interface ZoneBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function zoneBounds(path: string): ZoneBounds | null {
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

export function zoneViewBox(path: string): string | null {
  const bounds = zoneBounds(path);
  if (bounds === null) return null;
  const { minX, maxX, minY, maxY } = bounds;
  const margin = Math.max(maxX - minX, maxY - minY, 1) * MARGIN_SHARE;
  return [
    minX - margin,
    minY - margin,
    maxX - minX + 2 * margin,
    maxY - minY + 2 * margin,
  ]
    .map((value) => Math.round(value))
    .join(' ');
}

export function zoneMapPosition(path: string): string | null {
  const bounds = zoneBounds(path);
  if (bounds === null) return null;
  const { minX, maxX, minY, maxY } = bounds;
  const span = Math.max(maxX - minX, maxY - minY, 1);
  const fittingZoom = Math.log2(
    (2 * Math.PI * EARTH_RADIUS * FRAME_PIXELS) /
      (WORLD_PIXELS_AT_ZOOM_0 * span),
  );
  const zoomSteps = Math.min(
    Math.max(
      Math.floor(fittingZoom * ZOOM_STEPS_PER_LEVEL),
      NEIGHBOURHOOD_ZOOMS.minzoom * ZOOM_STEPS_PER_LEVEL,
    ),
    NEIGHBOURHOOD_ZOOMS.maxzoom * ZOOM_STEPS_PER_LEVEL - 1,
  );
  const x = (minX + maxX) / 2;
  const y = -(minY + maxY) / 2;
  const longitude = (x / EARTH_RADIUS) * (180 / Math.PI);
  const latitude =
    (2 * Math.atan(Math.exp(y / EARTH_RADIUS)) - Math.PI / 2) * (180 / Math.PI);
  return `${zoomSteps / ZOOM_STEPS_PER_LEVEL}/${latitude.toFixed(5)}/${longitude.toFixed(5)}`;
}
