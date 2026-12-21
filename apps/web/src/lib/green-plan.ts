import type {
  FillLayerSpecification,
  LayerSpecification,
  TransformStyleFunction,
} from 'maplibre-gl';
import { INK_COLOR } from '@/lib/map-colors';

export const PLAN_COLORS = {
  ground: '#bcd3a6',
  builtArea: '#c6d9b2',
  vegetation: '#a3c08b',
  water: '#8fc1d4',
  road: '#ffffff',
  roadEdge: '#9db58a',
  path: '#efe7d2',
  building: '#e9e6d6',
} as const;

type Tint = keyof typeof PLAN_COLORS | 'hidden' | 'kept';

interface TintRule {
  sourceLayer: RegExp;
  id?: RegExp;
  tint: Tint;
}

const TINT_RULES: readonly TintRule[] = [
  { sourceLayer: /^fond_opaque$/, tint: 'ground' },
  { sourceLayer: /^bati_zone_surf$/, tint: 'builtArea' },
  { sourceLayer: /^bati_zai$/, id: /vert/i, tint: 'vegetation' },
  { sourceLayer: /^bati_zai$/, tint: 'builtArea' },
  { sourceLayer: /^ocs_vegetation_surf$/, tint: 'vegetation' },
  { sourceLayer: /^oro_relief$/, id: /zone bois/i, tint: 'vegetation' },
  { sourceLayer: /^oro_relief$/, tint: 'hidden' },
  { sourceLayer: /^oro_courbe$/, tint: 'hidden' },
  { sourceLayer: /^toponyme_oro_/, id: /courbe/i, tint: 'hidden' },
  {
    sourceLayer: /^(toponyme_)?parcellaire_(parcelle|section)$/,
    tint: 'hidden',
  },
  { sourceLayer: /^hydro_(surf|ponc|reseau)/, tint: 'water' },
  { sourceLayer: /^routier_route/, id: /filet ext/i, tint: 'roadEdge' },
  { sourceLayer: /^routier_route/, tint: 'road' },
  { sourceLayer: /^routier_chemin/, tint: 'path' },
  {
    sourceLayer: /^bati_surf$/,
    id: /cimeti|sporti|piste|hydro/i,
    tint: 'kept',
  },
  { sourceLayer: /^bati_surf$/, tint: 'building' },
];

function tintOf(layer: LayerSpecification): Tint {
  if (layer.type === 'background') return 'ground';
  const sourceLayer =
    'source-layer' in layer ? (layer['source-layer'] ?? '') : '';
  const rule = TINT_RULES.find(
    (candidate) =>
      candidate.sourceLayer.test(sourceLayer) &&
      (candidate.id?.test(layer.id) ?? true),
  );
  return rule?.tint ?? 'kept';
}

function paintedFill(
  layer: FillLayerSpecification,
  color: string,
): FillLayerSpecification {
  if (layer.paint?.['fill-pattern'] !== undefined) return layer;
  return {
    ...layer,
    paint: {
      ...layer.paint,
      'fill-color': color,
      'fill-outline-color': color,
      'fill-opacity': 1,
    },
  };
}

function painted(layer: LayerSpecification, color: string): LayerSpecification {
  if (layer.type === 'fill') return paintedFill(layer, color);
  if (layer.type === 'line' && layer.paint?.['line-pattern'] === undefined) {
    return { ...layer, paint: { ...layer.paint, 'line-color': color } };
  }
  if (layer.type === 'circle') {
    return { ...layer, paint: { ...layer.paint, 'circle-color': color } };
  }
  if (layer.type === 'background') {
    return { ...layer, paint: { ...layer.paint, 'background-color': color } };
  }
  return layer;
}

function recolored(layer: LayerSpecification): LayerSpecification[] {
  const tint = tintOf(layer);
  if (tint === 'hidden') return [];
  if (tint === 'kept') return [layer];
  return [painted(layer, PLAN_COLORS[tint])];
}

export const onGreenPlan: TransformStyleFunction = (_previous, next) => ({
  ...next,
  layers: [
    {
      id: 'plan-background',
      type: 'background',
      paint: { 'background-color': PLAN_COLORS.ground },
    },
    ...next.layers.flatMap(recolored),
  ],
});

export const onFrancePlan: TransformStyleFunction = (previous, next) => {
  const plan = onGreenPlan(previous, next);
  return {
    ...plan,
    sources: {
      ...plan.sources,
      'france-mask': {
        type: 'geojson',
        data: '/france-mask.geojson',
        attribution:
          '<a href="https://www.data.gouv.fr/datasets/contours-france/">Contours France</a> © La Manufacture des lamas, d’après Admin Express (IGN)',
      },
    },
    layers: [
      ...plan.layers.filter((layer) => layer.type !== 'symbol'),
      {
        id: 'france-mask',
        type: 'fill',
        source: 'france-mask',
        paint: { 'fill-color': INK_COLOR, 'fill-opacity': 0.24 },
      },
      ...plan.layers.filter((layer) => layer.type === 'symbol'),
    ],
  };
};
