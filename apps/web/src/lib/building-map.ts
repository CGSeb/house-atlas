import type {
  ExpressionSpecification,
  Map as MapLibreMap,
  MapMouseEvent,
} from 'maplibre-gl';
import { z } from 'zod';
import { ENERGY_COLORS } from '@/lib/energy-labels';
import {
  FACADE_COLOR,
  INK_COLOR,
  NO_DPE_BUILDING_COLOR,
} from '@/lib/map-colors';
import { type MapFilters, layerFilter } from '@/lib/map-filters';

const SOURCE_ID = 'buildings';
const SOURCE_LAYER = 'building_map';
export const BUILDINGS_LAYER_ID = 'buildings-fill';
export const BUILDING_VOLUMES_LAYER_ID = 'buildings-volumes';
const BUILDING_ROOFS_LAYER_ID = 'buildings-roofs';
export const BUILDING_LAYER_IDS = [
  BUILDING_VOLUMES_LAYER_ID,
  BUILDINGS_LAYER_ID,
  BUILDING_ROOFS_LAYER_ID,
] as const;
/** Buildings are drawn from this zoom; below it, the map shows neighbourhoods. */
export const BUILDINGS_MIN_ZOOM = 14;
const SELECTED_COLOR = INK_COLOR;
const VOLUME_OPACITY = 0.9;
const ROOF_THICKNESS_M = 0.5;
const HIGHLIGHT_LAYERS = [
  { id: 'buildings-selected-casing', color: '#ffffff', width: 7 },
  { id: 'buildings-selected', color: SELECTED_COLOR, width: 3.5 },
] as const;

const BuildingFeatureSchema = z.object({ rnb_id: z.string() });

/** Draws the selected building with a thick outline, so it stands out without relying on color. */
export interface BuildingLayers {
  highlight: (rnbId: string | null) => void;
}

type BuildingFilter = NonNullable<Parameters<MapLibreMap['setFilter']>[1]>;

const LABEL_COLOR: ExpressionSpecification = [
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
  NO_DPE_BUILDING_COLOR,
];

const RENDER_HEIGHT: ExpressionSpecification = [
  'coalesce',
  ['to-number', ['get', 'render_height']],
  0,
];

export function isThreeD(map: MapLibreMap): boolean {
  return Math.round(map.getPitch()) >= 1;
}

function selectedFilter(rnbId: string | null): BuildingFilter {
  return ['==', ['get', 'rnb_id'], rnbId ?? ''];
}

function volumeColor(rnbId: string | null): ExpressionSpecification {
  return [
    'case',
    ['==', ['get', 'rnb_id'], rnbId ?? ''],
    SELECTED_COLOR,
    FACADE_COLOR,
  ];
}

function fillFilter(filters: MapFilters, threeD: boolean): BuildingFilter {
  const kept = layerFilter(filters);
  return threeD ? ['all', kept, ['<=', RENDER_HEIGHT, 0]] : kept;
}

function volumeFilter(filters: MapFilters): BuildingFilter {
  return ['all', layerFilter(filters), ['>', RENDER_HEIGHT, 0]];
}

function addHighlight(map: MapLibreMap, rnbId: string | null): void {
  for (const { id, color, width } of HIGHLIGHT_LAYERS) {
    map.addLayer({
      id,
      type: 'line',
      source: SOURCE_ID,
      'source-layer': SOURCE_LAYER,
      minzoom: BUILDINGS_MIN_ZOOM,
      filter: selectedFilter(rnbId),
      paint: { 'line-color': color, 'line-width': width },
    });
  }
}

function addVolumes(
  map: MapLibreMap,
  filters: MapFilters,
  rnbId: string | null,
): void {
  map.addLayer({
    id: BUILDING_VOLUMES_LAYER_ID,
    type: 'fill-extrusion',
    source: SOURCE_ID,
    'source-layer': SOURCE_LAYER,
    minzoom: BUILDINGS_MIN_ZOOM,
    filter: volumeFilter(filters),
    layout: { visibility: isThreeD(map) ? 'visible' : 'none' },
    paint: {
      'fill-extrusion-color': volumeColor(rnbId),
      'fill-extrusion-height': RENDER_HEIGHT,
      'fill-extrusion-opacity': VOLUME_OPACITY,
    },
  });
}

function addRoofs(map: MapLibreMap, filters: MapFilters): void {
  map.addLayer({
    id: BUILDING_ROOFS_LAYER_ID,
    type: 'fill-extrusion',
    source: SOURCE_ID,
    'source-layer': SOURCE_LAYER,
    minzoom: BUILDINGS_MIN_ZOOM,
    filter: volumeFilter(filters),
    layout: { visibility: isThreeD(map) ? 'visible' : 'none' },
    paint: {
      'fill-extrusion-color': LABEL_COLOR,
      'fill-extrusion-base': RENDER_HEIGHT,
      'fill-extrusion-height': ['+', RENDER_HEIGHT, ROOF_THICKNESS_M],
      'fill-extrusion-opacity': VOLUME_OPACITY,
    },
  });
}

function addBuildings(
  map: MapLibreMap,
  origin: string,
  filter: BuildingFilter,
): void {
  map.addSource(SOURCE_ID, {
    type: 'vector',
    tiles: [`${origin}/tiles/${SOURCE_LAYER}/{z}/{x}/{y}`],
    minzoom: BUILDINGS_MIN_ZOOM,
    maxzoom: 18,
  });
  map.addLayer({
    id: BUILDINGS_LAYER_ID,
    type: 'fill',
    source: SOURCE_ID,
    'source-layer': SOURCE_LAYER,
    minzoom: BUILDINGS_MIN_ZOOM,
    filter,
    paint: {
      'fill-opacity': 0.8,
      'fill-outline-color': INK_COLOR,
      'fill-color': LABEL_COLOR,
    },
  });
}

function trackThreeD(map: MapLibreMap, filters: () => MapFilters): void {
  let threeD = isThreeD(map);
  map.on('pitch', () => {
    if (isThreeD(map) === threeD) return;
    threeD = !threeD;
    filterBuildings(map, filters());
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
): BuildingLayers {
  let selected: string | null = null;
  map.on('load', () => {
    addBuildings(map, origin, fillFilter(filters(), isThreeD(map)));
    addHighlight(map, selected);
    addVolumes(map, filters(), selected);
    addRoofs(map, filters());
    trackThreeD(map, filters);
  });
  map.on('click', (event: MapMouseEvent) => {
    const [feature] = map.queryRenderedFeatures(event.point, {
      layers: [...BUILDING_LAYER_IDS],
    });
    const building = BuildingFeatureSchema.safeParse(feature?.properties);
    onSelect(building.success ? building.data.rnb_id : null);
  });
  return {
    highlight: (rnbId) => {
      selected = rnbId;
      for (const { id } of HIGHLIGHT_LAYERS) {
        if (map.getLayer(id) !== undefined) {
          map.setFilter(id, selectedFilter(rnbId));
        }
      }
      if (map.getLayer(BUILDING_VOLUMES_LAYER_ID) !== undefined) {
        map.setPaintProperty(
          BUILDING_VOLUMES_LAYER_ID,
          'fill-extrusion-color',
          volumeColor(rnbId),
        );
      }
    },
  };
}

/** Draws only the buildings these filters keep; a building no longer drawn can no longer be clicked. */
export function filterBuildings(map: MapLibreMap, filters: MapFilters): void {
  const threeD = isThreeD(map);
  if (map.getLayer(BUILDINGS_LAYER_ID) !== undefined) {
    map.setFilter(BUILDINGS_LAYER_ID, fillFilter(filters, threeD));
  }
  for (const id of [BUILDING_VOLUMES_LAYER_ID, BUILDING_ROOFS_LAYER_ID]) {
    if (map.getLayer(id) === undefined) continue;
    map.setFilter(id, volumeFilter(filters));
    map.setLayoutProperty(id, 'visibility', threeD ? 'visible' : 'none');
  }
}
