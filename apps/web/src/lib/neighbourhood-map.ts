import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import { z } from 'zod';
import { communeLabelAt } from '@/lib/commune-map';
import { INK_COLOR } from '@/lib/map-colors';

const SOURCE_ID = 'neighbourhoods';
const SOURCE_LAYER = 'iris_map';
const FILL_LAYER_ID = 'neighbourhoods-fill';
export const LABEL_POINTS = 'neighbourhoods-label-points';
const OUTLINE_LAYER_ID = 'neighbourhoods-outline';
const SELECTED_LAYER_ID = 'neighbourhoods-selected';
const CENTRE_LAYER_ID = 'neighbourhoods-centre';
const MIN_ZOOM = 10;
/** Buildings take over from this zoom. */
const MAX_ZOOM = 14;
const OUTLINE_COLOR = INK_COLOR;

const NeighbourhoodFeatureSchema = z.object({
  code: z.string(),
  name: z.string(),
  commune: z.string(),
});

export type VisibleNeighbourhood = z.infer<typeof NeighbourhoodFeatureSchema>;

export interface NeighbourhoodHandlers {
  onSelect: (code: string | null) => void;
  onVisible: (neighbourhoods: VisibleNeighbourhood[]) => void;
  onCentre: (neighbourhood: VisibleNeighbourhood | null) => void;
}

export interface NeighbourhoodLayer {
  highlight: (code: string | null) => void;
}

export const NEIGHBOURHOOD_ZOOMS = { minzoom: MIN_ZOOM, maxzoom: MAX_ZOOM };

function addPoints(map: MapLibreMap, origin: string): void {
  map.addSource(LABEL_POINTS, {
    type: 'vector',
    tiles: [`${origin}/tiles/iris_label_map/{z}/{x}/{y}`],
    minzoom: MIN_ZOOM,
    maxzoom: MAX_ZOOM - 1,
  });
  map.addLayer({
    id: LABEL_POINTS,
    type: 'circle',
    source: LABEL_POINTS,
    'source-layer': 'iris_label_map',
    ...NEIGHBOURHOOD_ZOOMS,
    paint: { 'circle-opacity': 0 },
  });
}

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
    ...NEIGHBOURHOOD_ZOOMS,
    paint: { 'fill-opacity': 0 },
  });
  map.addLayer({
    id: OUTLINE_LAYER_ID,
    type: 'line',
    ...layer,
    ...NEIGHBOURHOOD_ZOOMS,
    paint: { 'line-color': OUTLINE_COLOR, 'line-width': 1.5 },
  });
  map.addLayer({
    id: SELECTED_LAYER_ID,
    type: 'line',
    ...layer,
    ...NEIGHBOURHOOD_ZOOMS,
    filter: ['==', ['get', 'code'], ''],
    paint: { 'line-color': OUTLINE_COLOR, 'line-width': 5 },
  });
  map.addLayer({
    id: CENTRE_LAYER_ID,
    type: 'fill',
    ...layer,
    minzoom: MIN_ZOOM,
    paint: { 'fill-opacity': 0 },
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

export function centreNeighbourhood(
  map: MapLibreMap,
): VisibleNeighbourhood | null {
  for (const feature of map.queryRenderedFeatures(
    map.project(map.getCenter()),
    { layers: [CENTRE_LAYER_ID] },
  )) {
    const neighbourhood = neighbourhoodOf(feature.properties);
    if (neighbourhood !== null) return neighbourhood;
  }
  return null;
}

export function connectNeighbourhoods(
  map: MapLibreMap,
  origin: string,
  { onSelect, onVisible, onCentre }: NeighbourhoodHandlers,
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
    addPoints(map, origin);
    applyHighlight();
  });
  map.on('click', (event: MapMouseEvent) => {
    if (communeLabelAt(map, event.point) !== null) return;
    const [feature] = map.queryRenderedFeatures(event.point, {
      layers: [FILL_LAYER_ID],
    });
    onSelect(neighbourhoodOf(feature?.properties)?.code ?? null);
  });
  map.on('idle', () => {
    onVisible(visibleNeighbourhoods(map));
    onCentre(centreNeighbourhood(map));
  });
  return {
    highlight: (code) => {
      highlighted = code;
      applyHighlight();
    },
  };
}
