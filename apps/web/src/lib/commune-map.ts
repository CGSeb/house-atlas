import { CommuneParamsSchema } from '@house-atlas/shared';
import type { Map as MapLibreMap, MapMouseEvent, PointLike } from 'maplibre-gl';
import { z } from 'zod';
import {
  COMMUNE_COLOR,
  pillImage,
  pillImageExpression,
  pillOfImageId,
} from '@/lib/commune-pill';

const OUTLINE_SOURCE_ID = 'communes';
const OUTLINE_SOURCE_LAYER = 'commune_map';
const LABEL_SOURCE_ID = 'commune-labels';
const LABEL_SOURCE_LAYER = 'commune_label_map';
const SELECTED_LAYER_ID = 'communes-selected';
export const COMMUNE_LABELS_LAYER_ID = 'communes-labels';
const MIN_ZOOM = 8;
const MAX_ZOOM = 14;

export const COMMUNE_ZOOMS = { minzoom: MIN_ZOOM, maxzoom: MAX_ZOOM };

const CommuneFeatureSchema = z.object({
  code: CommuneParamsSchema.shape.code,
  name: z.string().min(1),
});

export type VisibleCommune = z.infer<typeof CommuneFeatureSchema>;

export interface CommuneHandlers {
  onSelect: (commune: VisibleCommune | null) => void;
  onVisible: (communes: VisibleCommune[]) => void;
}

export interface CommuneLayer {
  highlight: (code: string | null) => void;
}

type LayerFilter = NonNullable<Parameters<MapLibreMap['setFilter']>[1]>;

const selectedFilter = (code: string | null): LayerFilter => [
  '==',
  ['get', 'code'],
  code ?? '',
];

function addSource(map: MapLibreMap, id: string, layer: string): void {
  map.addSource(id, {
    type: 'vector',
    tiles: [`${window.location.origin}/tiles/${layer}/{z}/{x}/{y}`],
    minzoom: MIN_ZOOM,
    maxzoom: MAX_ZOOM - 1,
  });
}

function addCommunes(map: MapLibreMap, selected: string | null): void {
  addSource(map, OUTLINE_SOURCE_ID, OUTLINE_SOURCE_LAYER);
  addSource(map, LABEL_SOURCE_ID, LABEL_SOURCE_LAYER);
  map.addLayer({
    id: SELECTED_LAYER_ID,
    type: 'line',
    source: OUTLINE_SOURCE_ID,
    'source-layer': OUTLINE_SOURCE_LAYER,
    ...COMMUNE_ZOOMS,
    filter: selectedFilter(selected),
    paint: { 'line-color': COMMUNE_COLOR, 'line-width': 5 },
  });
  map.addLayer({
    id: COMMUNE_LABELS_LAYER_ID,
    type: 'symbol',
    source: LABEL_SOURCE_ID,
    'source-layer': LABEL_SOURCE_LAYER,
    ...COMMUNE_ZOOMS,
    layout: { 'icon-image': pillImageExpression(selected) },
  });
}

function communeOf(properties: unknown): VisibleCommune | null {
  const parsed = CommuneFeatureSchema.safeParse(properties);
  return parsed.success ? parsed.data : null;
}

export function communeLabelAt(
  map: MapLibreMap,
  point: PointLike,
): VisibleCommune | null {
  if (map.getLayer(COMMUNE_LABELS_LAYER_ID) === undefined) return null;
  for (const feature of map.queryRenderedFeatures(point, {
    layers: [COMMUNE_LABELS_LAYER_ID],
  })) {
    const commune = communeOf(feature.properties);
    if (commune !== null) return commune;
  }
  return null;
}

function visibleCommunes(map: MapLibreMap): VisibleCommune[] {
  if (map.getLayer(COMMUNE_LABELS_LAYER_ID) === undefined) return [];
  const byCode = new Map<string, VisibleCommune>();
  for (const feature of map.queryRenderedFeatures({
    layers: [COMMUNE_LABELS_LAYER_ID],
  })) {
    const commune = communeOf(feature.properties);
    if (commune !== null) byCode.set(commune.code, commune);
  }
  return [...byCode.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'fr'),
  );
}

function drawMissingPill(map: MapLibreMap, id: string): void {
  const pill = pillOfImageId(id);
  if (pill === null || map.hasImage(id)) return;
  const image = pillImage(pill);
  if (image === null) return;
  map.addImage(id, image.data, { pixelRatio: image.pixelRatio });
}

export function connectCommunes(
  map: MapLibreMap,
  { onSelect, onVisible }: CommuneHandlers,
): CommuneLayer {
  let highlighted: string | null = null;
  map.on('load', () => addCommunes(map, highlighted));
  map.setMissingStyleImageResolver((id) => drawMissingPill(map, id));
  map.on('click', (event: MapMouseEvent) => {
    onSelect(communeLabelAt(map, event.point));
  });
  map.on('mousemove', (event: MapMouseEvent) => {
    map.getCanvas().style.cursor =
      communeLabelAt(map, event.point) === null ? '' : 'pointer';
  });
  map.on('idle', () => onVisible(visibleCommunes(map)));
  return {
    highlight: (code) => {
      highlighted = code;
      if (map.getLayer(SELECTED_LAYER_ID) === undefined) return;
      map.setFilter(SELECTED_LAYER_ID, selectedFilter(code));
      map.setLayoutProperty(
        COMMUNE_LABELS_LAYER_ID,
        'icon-image',
        pillImageExpression(code),
      );
    },
  };
}
