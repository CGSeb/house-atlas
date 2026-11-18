import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import { z } from 'zod';

const SOURCE_ID = 'buildings';
const SOURCE_LAYER = 'building_map';
const LAYER_ID = 'buildings-fill';
const MIN_ZOOM = 14;

const BuildingSchema = z.object({
  rnb_id: z.string(),
  energy_label: z.string().nullish(),
  construction_year: z.number().nullish(),
});

export type Building = z.infer<typeof BuildingSchema>;

function addBuildings(map: MapLibreMap, origin: string): void {
  map.addSource(SOURCE_ID, {
    type: 'vector',
    tiles: [`${origin}/tiles/${SOURCE_LAYER}/{z}/{x}/{y}`],
    minzoom: MIN_ZOOM,
    maxzoom: 18,
  });
  map.addLayer({
    id: LAYER_ID,
    type: 'fill',
    source: SOURCE_ID,
    'source-layer': SOURCE_LAYER,
    minzoom: MIN_ZOOM,
    paint: {
      'fill-opacity': 0.8,
      'fill-outline-color': '#4b5563',
      'fill-color': [
        'match',
        ['get', 'energy_label'],
        'A',
        '#319834',
        'B',
        '#33cc31',
        'C',
        '#cbfc34',
        'D',
        '#fbfe06',
        'E',
        '#fbcc05',
        'F',
        '#fc9935',
        'G',
        '#fc0205',
        '#b8bcc2',
      ],
    },
  });
}

/** Draws the buildings once the map is ready, and reports the one under each click. */
export function connectBuildings(
  map: MapLibreMap,
  origin: string,
  onSelect: (building: Building | null) => void,
): void {
  map.on('load', () => addBuildings(map, origin));
  map.on('click', (event: MapMouseEvent) => {
    const [feature] = map.queryRenderedFeatures(event.point, {
      layers: [LAYER_ID],
    });
    const building = BuildingSchema.safeParse(feature?.properties);
    onSelect(building.success ? building.data : null);
  });
}
