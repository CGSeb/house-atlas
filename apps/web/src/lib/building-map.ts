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

interface HighlightLayer {
  id: string;
  color: string;
  width: number;
}

interface ZoomBand {
  source: string;
  path: string;
  sourceLayer: string;
  minSourceZoom: number;
  maxSourceZoom: number;
  layerZoomRange?: { maxzoom?: number };
  fill: string;
  volumes: string;
  roofs: string;
  highlights: readonly HighlightLayer[];
}

/** Buildings are drawn from this zoom; below it, the map shows neighbourhoods. */
export const BUILDINGS_MIN_ZOOM = 14;
const SELECTED_COLOR = INK_COLOR;
const VOLUME_OPACITY = 0.9;
const ROOF_THICKNESS_M = 0.5;

function highlightLayers(suffix: string): readonly HighlightLayer[] {
  return [
    { id: `buildings-selected-casing${suffix}`, color: '#ffffff', width: 7 },
    { id: `buildings-selected${suffix}`, color: SELECTED_COLOR, width: 3.5 },
  ];
}

const BANDS: readonly ZoomBand[] = [
  {
    source: 'buildings',
    path: 'building_map',
    sourceLayer: 'building_map',
    minSourceZoom: BUILDINGS_MIN_ZOOM + 1,
    maxSourceZoom: 18,
    fill: 'buildings-fill',
    volumes: 'buildings-volumes',
    roofs: 'buildings-roofs',
    highlights: highlightLayers(''),
  },
  {
    source: 'buildings-z14',
    path: 'building_map',
    sourceLayer: 'building_map_zoom14',
    minSourceZoom: BUILDINGS_MIN_ZOOM,
    maxSourceZoom: BUILDINGS_MIN_ZOOM + 1,
    layerZoomRange: { maxzoom: BUILDINGS_MIN_ZOOM + 1 },
    fill: 'buildings-fill-z14',
    volumes: 'buildings-volumes-z14',
    roofs: 'buildings-roofs-z14',
    highlights: highlightLayers('-z14'),
  },
];

export const BUILDING_LAYER_IDS: readonly string[] = BANDS.flatMap((band) => [
  band.volumes,
  band.fill,
  band.roofs,
]);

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

function isThreeD(map: MapLibreMap): boolean {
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

function addHighlight(
  map: MapLibreMap,
  rnbId: string | null,
  band: ZoomBand,
): void {
  for (const { id, color, width } of band.highlights) {
    map.addLayer({
      id,
      type: 'line',
      source: band.source,
      'source-layer': band.sourceLayer,
      minzoom: BUILDINGS_MIN_ZOOM,
      ...band.layerZoomRange,
      filter: selectedFilter(rnbId),
      paint: { 'line-color': color, 'line-width': width },
    });
  }
}

function addVolumes(
  map: MapLibreMap,
  filters: MapFilters,
  rnbId: string | null,
  band: ZoomBand,
): void {
  map.addLayer({
    id: band.volumes,
    type: 'fill-extrusion',
    source: band.source,
    'source-layer': band.sourceLayer,
    minzoom: BUILDINGS_MIN_ZOOM,
    ...band.layerZoomRange,
    filter: volumeFilter(filters),
    layout: { visibility: isThreeD(map) ? 'visible' : 'none' },
    paint: {
      'fill-extrusion-color': volumeColor(rnbId),
      'fill-extrusion-height': RENDER_HEIGHT,
      'fill-extrusion-opacity': VOLUME_OPACITY,
    },
  });
}

function addRoofs(map: MapLibreMap, filters: MapFilters, band: ZoomBand): void {
  map.addLayer({
    id: band.roofs,
    type: 'fill-extrusion',
    source: band.source,
    'source-layer': band.sourceLayer,
    minzoom: BUILDINGS_MIN_ZOOM,
    ...band.layerZoomRange,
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
  band: ZoomBand,
): void {
  map.addSource(band.source, {
    type: 'vector',
    tiles: [`${origin}/tiles/${band.path}/{z}/{x}/{y}`],
    minzoom: band.minSourceZoom,
    maxzoom: band.maxSourceZoom,
  });
  map.addLayer({
    id: band.fill,
    type: 'fill',
    source: band.source,
    'source-layer': band.sourceLayer,
    minzoom: BUILDINGS_MIN_ZOOM,
    ...band.layerZoomRange,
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
    for (const band of BANDS) {
      addBuildings(map, origin, fillFilter(filters(), isThreeD(map)), band);
      addHighlight(map, selected, band);
      addVolumes(map, filters(), selected, band);
      addRoofs(map, filters(), band);
    }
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
      for (const band of BANDS) {
        for (const { id } of band.highlights) {
          if (map.getLayer(id) !== undefined) {
            map.setFilter(id, selectedFilter(rnbId));
          }
        }
        if (map.getLayer(band.volumes) !== undefined) {
          map.setPaintProperty(
            band.volumes,
            'fill-extrusion-color',
            volumeColor(rnbId),
          );
        }
      }
    },
  };
}

/** Draws only the buildings these filters keep; a building no longer drawn can no longer be clicked. */
export function filterBuildings(map: MapLibreMap, filters: MapFilters): void {
  const threeD = isThreeD(map);
  for (const band of BANDS) {
    if (map.getLayer(band.fill) !== undefined) {
      map.setFilter(band.fill, fillFilter(filters, threeD));
    }
    for (const id of [band.volumes, band.roofs]) {
      if (map.getLayer(id) === undefined) continue;
      map.setFilter(id, volumeFilter(filters));
      map.setLayoutProperty(id, 'visibility', threeD ? 'visible' : 'none');
    }
  }
}
