import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import { z } from 'zod';

const SOURCE_ID = 'neighbourhoods';
const SOURCE_LAYER = 'iris_map';
const FILL_LAYER_ID = 'neighbourhoods-fill';
const OUTLINE_LAYER_ID = 'neighbourhoods-outline';
const SELECTED_LAYER_ID = 'neighbourhoods-selected';
const MIN_ZOOM = 10;
/** Buildings take over from this zoom. */
const MAX_ZOOM = 14;
const OUTLINE_COLOR = '#1d4ed8';

const NeighbourhoodFeatureSchema = z.object({
  code: z.string(),
  name: z.string(),
  commune: z.string(),
});

export type VisibleNeighbourhood = z.infer<typeof NeighbourhoodFeatureSchema>;

export interface NeighbourhoodHandlers {
  onSelect: (code: string | null) => void;
  onVisible: (neighbourhoods: VisibleNeighbourhood[]) => void;
}

export interface NeighbourhoodLayer {
  highlight: (code: string | null) => void;
}

const zoomRange = { minzoom: MIN_ZOOM, maxzoom: MAX_ZOOM };

function addNeighbourhoods(map: MapLibreMap, origin: string): void {
  map.addSource(SOURCE_ID, {
    type: 'vector',
    tiles: [`${origin}/tiles/${SOURCE_LAYER}/{z}/{x}/{y}`],
    minzoom: MIN_ZOOM,
    maxzoom: MAX_ZOOM - 1,
  });
  const layer = { source: SOURCE_ID, 'source-layer': SOURCE_LAYER };
  map.addLayer({
    id: FILL_LAYER_ID,
    type: 'fill',
    ...layer,
    ...zoomRange,
    paint: { 'fill-color': OUTLINE_COLOR, 'fill-opacity': 0.06 },
  });
  map.addLayer({
    id: OUTLINE_LAYER_ID,
    type: 'line',
    ...layer,
    ...zoomRange,
    paint: { 'line-color': OUTLINE_COLOR, 'line-width': 1.5 },
  });
  map.addLayer({
    id: SELECTED_LAYER_ID,
    type: 'line',
    ...layer,
    ...zoomRange,
    filter: ['==', ['get', 'code'], ''],
    paint: { 'line-color': OUTLINE_COLOR, 'line-width': 5 },
  });
}

function neighbourhoodOf(properties: unknown): VisibleNeighbourhood | null {
  const parsed = NeighbourhoodFeatureSchema.safeParse(properties);
  return parsed.success ? parsed.data : null;
}

/** The neighbourhoods drawn in the view, once each, in alphabetical order. */
function visibleNeighbourhoods(map: MapLibreMap): VisibleNeighbourhood[] {
  const byCode = new Map<string, VisibleNeighbourhood>();
  for (const feature of map.queryRenderedFeatures({
    layers: [FILL_LAYER_ID],
  })) {
    const neighbourhood = neighbourhoodOf(feature.properties);
    if (neighbourhood !== null) byCode.set(neighbourhood.code, neighbourhood);
  }
  return [...byCode.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'fr'),
  );
}

/**
 * Draws the outlines of the IRIS zones from zoom 10 to 14, reports the one under
 * each click and the ones in view, and highlights the selected one.
 */
export function connectNeighbourhoods(
  map: MapLibreMap,
  origin: string,
  { onSelect, onVisible }: NeighbourhoodHandlers,
): NeighbourhoodLayer {
  let highlighted: string | null = null;
  const applyHighlight = (): void => {
    if (map.getLayer(SELECTED_LAYER_ID) === undefined) return;
    map.setFilter(SELECTED_LAYER_ID, [
      '==',
      ['get', 'code'],
      highlighted ?? '',
    ]);
  };
  map.on('load', () => {
    addNeighbourhoods(map, origin);
    applyHighlight();
  });
  map.on('click', (event: MapMouseEvent) => {
    const [feature] = map.queryRenderedFeatures(event.point, {
      layers: [FILL_LAYER_ID],
    });
    onSelect(neighbourhoodOf(feature?.properties)?.code ?? null);
  });
  map.on('idle', () => onVisible(visibleNeighbourhoods(map)));
  return {
    highlight: (code) => {
      highlighted = code;
      applyHighlight();
    },
  };
}
