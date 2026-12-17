import type { TransformStyleFunction } from 'maplibre-gl';

export const onWhiteBackground: TransformStyleFunction = (_previous, next) => ({
  ...next,
  layers: [
    {
      id: 'plan-background',
      type: 'background',
      paint: { 'background-color': '#FFFFFF' },
    },
    ...next.layers,
  ],
});
