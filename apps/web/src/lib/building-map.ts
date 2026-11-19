import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import { z } from 'zod';
import { ENERGY_COLORS, NO_LABEL_COLOR } from '@/lib/energy-labels';
import { type MapFilters, layerFilter } from '@/lib/map-filters';

const SOURCE_ID = 'buildings';
const SOURCE_LAYER = 'building_map';
const LAYER_ID = 'buildings-fill';
/** Buildings are drawn from this zoom; below it, the map shows neighbourhoods. */
export const BUILDINGS_MIN_ZOOM = 14;

const BuildingFeatureSchema = z.object({ rnb_id: z.string() });

function addBuildings(
  map: MapLibreMap,
  origin: string,
  filters: () => MapFilters,
): void {
  map.addSource(SOURCE_ID, {
    type: 'vector',
    tiles: [`${origin}/tiles/${SOURCE_LAYER}/{z}/{x}/{y}`],
    minzoom: BUILDINGS_MIN_ZOOM,
    maxzoom: 18,
  });
  map.addLayer({
    id: LAYER_ID,
    type: 'fill',
    source: SOURCE_ID,
    'source-layer': SOURCE_LAYER,
    minzoom: BUILDINGS_MIN_ZOOM,
    filter: layerFilter(filters()),
    paint: {
      'fill-opacity': 0.8,
      'fill-outline-color': '#4b5563',
      'fill-color': [
        'match',
        ['get', 'energy_label'],
        'A',
        ENERGY_COLORS.A,
        'B',
        ENERGY_COLORS.B,
        'C',
        ENERGY_COLORS.C,
        'D',
        ENERGY_COLORS.D,
        'E',
        ENERGY_COLORS.E,
        'F',
        ENERGY_COLORS.F,
        'G',
        ENERGY_COLORS.G,
        NO_LABEL_COLOR,
      ],
    },
  });
}

/**
 * Draws the buildings that `filters` keep once the map is ready, and reports
 * the identifier of the one under each click.
 */
export function connectBuildings(
  map: MapLibreMap,
  { origin, filters }: { origin: string; filters: () => MapFilters },
  onSelect: (rnbId: string | null) => void,
): void {
  map.on('load', () => addBuildings(map, origin, filters));
  map.on('click', (event: MapMouseEvent) => {
    const [feature] = map.queryRenderedFeatures(event.point, {
      layers: [LAYER_ID],
    });
    const building = BuildingFeatureSchema.safeParse(feature?.properties);
    onSelect(building.success ? building.data.rnb_id : null);
  });
}

/** Draws only the buildings these filters keep; a building no longer drawn can no longer be clicked. */
export function filterBuildings(map: MapLibreMap, filters: MapFilters): void {
  if (map.getLayer(LAYER_ID) === undefined) return;
  map.setFilter(LAYER_ID, layerFilter(filters));
}
