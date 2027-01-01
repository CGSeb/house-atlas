import type { Map as MapLibreMap } from 'maplibre-gl';
import { z } from 'zod';
import { BUILDING_LAYER_IDS } from '@/lib/building-map';

const VISIBLE_BUILDINGS_MIN_ZOOM = 16;
export const VISIBLE_BUILDINGS_LIMIT = 20;

/** A building drawn on the map, as the keyboard list names it. */
export interface VisibleBuilding {
  rnbId: string;
  energyLabel: string | null;
}

const RenderedBuildingSchema = z.object({
  properties: z.object({
    rnb_id: z.string(),
    energy_label: z.string().nullish(),
  }),
  geometry: z.object({ coordinates: z.unknown() }),
});

type Position = [number, number];

const PositionSchema = z.tuple([z.number(), z.number()]).rest(z.unknown());

function positionsOf(coordinates: unknown): Position[] {
  const position = PositionSchema.safeParse(coordinates);
  if (position.success) return [[position.data[0], position.data[1]]];
  return Array.isArray(coordinates) ? coordinates.flatMap(positionsOf) : [];
}

function distanceFrom(center: Position, coordinates: unknown): number {
  const positions = positionsOf(coordinates);
  if (positions.length === 0) return Number.POSITIVE_INFINITY;
  const mean = (axis: 0 | 1): number =>
    positions.reduce((sum, position) => sum + position[axis], 0) /
    positions.length;
  // A degree of longitude shrinks with the cosine of the latitude.
  const east = (mean(0) - center[0]) * Math.cos((center[1] * Math.PI) / 180);
  return Math.hypot(east, mean(1) - center[1]);
}

/**
 * The buildings drawn on the map, closest to the center of the map first, at most
 * `VISIBLE_BUILDINGS_LIMIT`. Null below `VISIBLE_BUILDINGS_MIN_ZOOM`, where they are too many to list.
 */
export function visibleBuildings(map: MapLibreMap): VisibleBuilding[] | null {
  if (map.getZoom() < VISIBLE_BUILDINGS_MIN_ZOOM) return null;
  const { lng, lat } = map.getCenter();
  const nearest = new Map<string, VisibleBuilding & { distance: number }>();
  for (const feature of map.queryRenderedFeatures({
    layers: [...BUILDING_LAYER_IDS],
  })) {
    const parsed = RenderedBuildingSchema.safeParse(feature);
    if (!parsed.success) continue;
    const { properties, geometry } = parsed.data;
    const distance = distanceFrom([lng, lat], geometry.coordinates);
    const known = nearest.get(properties.rnb_id);
    if (known !== undefined && known.distance <= distance) continue;
    nearest.set(properties.rnb_id, {
      rnbId: properties.rnb_id,
      energyLabel: properties.energy_label ?? null,
      distance,
    });
  }
  return [...nearest.values()]
    .toSorted((first, second) => first.distance - second.distance)
    .slice(0, VISIBLE_BUILDINGS_LIMIT)
    .map(({ rnbId, energyLabel }) => ({ rnbId, energyLabel }));
}

/** Whether two lists name the same buildings in the same order. */
export function sameBuildings(
  first: VisibleBuilding[] | null,
  second: VisibleBuilding[] | null,
): boolean {
  if (first === null || second === null) return first === second;
  return (
    first.length === second.length &&
    first.every(
      (building, index) =>
        building.rnbId === second[index]?.rnbId &&
        building.energyLabel === second[index].energyLabel,
    )
  );
}
