import { act } from '@testing-library/react';
import type { MapOptions, StyleSpecification } from 'maplibre-gl';
import { expect, vi } from 'vitest';

type Handler = (event?: unknown) => void;

/** What the fake map was asked to do, and the features it answers with. */
export const fake = {
  handlers: new Map<string, Handler[]>(),
  layers: [] as string[],
  layerFilters: new Map<string, unknown>(),
  zoom: 16,
  loaded: true,
  pitch: 0,
  bearing: 0,
  fov: 36.86989764584402,
  size: { width: 0, height: 0 },
  eases: [] as unknown[],
  paints: [] as unknown[],
  filters: [] as unknown[],
  options: [] as unknown[],
  features: [] as unknown[],
  queryLayers: [] as string[][],
  communeRows: [] as number[],
  sources: [] as unknown[],
  hashes: [] as string[],
  jumps: [] as unknown[],
  fits: [] as unknown[],
  markers: [] as unknown[],
  layouts: [] as unknown[],
  layerLayouts: new Map<string, unknown>(),
  layerPaints: new Map<string, unknown>(),
  images: new Map<string, unknown>(),
  imageResolver: null as ((id: string) => void) | null,
  canvas: document.createElement('canvas'),
  creationError: null as Error | null,
  drawnStyles: [] as unknown[],
};

const IGN_PLAN_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'bckgrd',
      type: 'fill',
      source: 'plan_ign',
      'source-layer': 'fond_opaque',
      paint: { 'fill-color': '#FFFFFF' },
    },
  ],
};

function drawnStyle({ transformStyle }: MapOptions): StyleSpecification {
  return transformStyle === undefined
    ? IGN_PLAN_STYLE
    : transformStyle(undefined, structuredClone(IGN_PLAN_STYLE));
}

export function resetFake(): void {
  fake.handlers.clear();
  fake.layerFilters.clear();
  fake.layerLayouts.clear();
  fake.layerPaints.clear();
  fake.images.clear();
  fake.imageResolver = null;
  fake.zoom = 16;
  fake.loaded = true;
  fake.pitch = 0;
  fake.bearing = 0;
  fake.fov = 36.86989764584402;
  fake.size = { width: 0, height: 0 };
  fake.creationError = null;
  fake.canvas = document.createElement('canvas');
  for (const list of [
    fake.layers,
    fake.filters,
    fake.options,
    fake.features,
    fake.queryLayers,
    fake.communeRows,
    fake.sources,
    fake.hashes,
    fake.jumps,
    fake.fits,
    fake.markers,
    fake.layouts,
    fake.eases,
    fake.paints,
    fake.drawnStyles,
  ]) {
    list.length = 0;
  }
}

/** Fires a map event, a click at a fixed point for instance. */
export function emit(event: string): void {
  act(() => {
    for (const handler of fake.handlers.get(event) ?? []) {
      handler({ point: { x: 1, y: 2 } });
    }
  });
}

/** Stands for `maplibre-gl` with `vi.mock('maplibre-gl', () => import(…))`. */
export const setWorkerUrl = vi.fn<() => void>();

export class NavigationControl {}

export class Marker {
  readonly options: unknown;
  constructor(options: unknown) {
    this.options = options;
  }
  setLngLat(position: unknown): this {
    fake.markers.push({ options: this.options, position });
    return this;
  }
  addTo(): this {
    return this;
  }
}

interface Control {
  onAdd?: (map: FakeMap) => HTMLElement;
}

function containerOf(options: unknown): HTMLElement | null {
  if (typeof options !== 'object' || options === null) return null;
  if (!('container' in options)) return null;
  return options.container instanceof HTMLElement ? options.container : null;
}

class FakeMap {
  readonly container: HTMLElement | null;
  constructor(options: MapOptions) {
    if (fake.creationError !== null) throw fake.creationError;
    if (options.hash) {
      const parts = window.location.hash.split('/');
      const pitch = Number(parts[4] ?? 0);
      fake.pitch =
        parts.length >= 3 && pitch >= 0 && pitch <= 60
          ? pitch
          : (options.pitch ?? 0);
    }
    fake.options.push(options);
    fake.drawnStyles.push(drawnStyle(options));
    fake.hashes.push(window.location.hash);
    this.container = containerOf(options);
    if (this.container !== null)
      for (const [name, value] of Object.entries({
        clientWidth: fake.size.width,
        clientHeight: fake.size.height,
      }))
        Object.defineProperty(this.container, name, {
          value,
          configurable: true,
        });
  }
  addControl(control: Control): void {
    const element = control.onAdd?.(this);
    if (element !== undefined) this.container?.append(element);
  }
  getPitch(): number {
    return fake.pitch;
  }
  getBearing(): number {
    return fake.bearing;
  }
  getVerticalFieldOfView(): number {
    return fake.fov;
  }
  setPitch(value: number): void {
    fake.pitch = value;
    for (const handler of fake.handlers.get('pitch') ?? []) handler();
  }
  easeTo(options: { pitch?: number; bearing?: number }): void {
    fake.eases.push(options);
    if (options.pitch === undefined) return;
    fake.pitch = options.pitch;
    for (const handler of fake.handlers.get('pitch') ?? []) handler();
  }
  setPaintProperty(id: string, name: string, value: unknown): void {
    fake.paints.push({ id, name, value });
  }
  addLayer({
    id,
    filter,
    layout,
    paint,
  }: {
    id: string;
    filter?: unknown;
    layout?: unknown;
    paint?: unknown;
  }): void {
    fake.layers.push(id);
    if (filter !== undefined) fake.layerFilters.set(id, filter);
    if (layout !== undefined) fake.layerLayouts.set(id, layout);
    if (paint !== undefined) fake.layerPaints.set(id, paint);
  }
  setLayoutProperty(id: string, name: string, value: unknown): void {
    fake.layouts.push({ id, name, value });
  }
  setMissingStyleImageResolver(resolver: (id: string) => void): void {
    fake.imageResolver = resolver;
  }
  hasImage(id: string): boolean {
    return fake.images.has(id);
  }
  addImage(id: string, image: unknown, options: unknown): void {
    fake.images.set(id, { image, options });
  }
  getLayer(id: string): unknown {
    return fake.layers.includes(id) ? { id } : undefined;
  }
  setFilter(id: string, filter: unknown): void {
    fake.filters.push({ id, filter });
  }
  addSource(id: string, source: unknown): void {
    fake.sources.push({ id, source });
  }
  on(event: string, handler: Handler): void {
    fake.handlers.set(event, [...(fake.handlers.get(event) ?? []), handler]);
  }
  loaded(): boolean {
    return fake.loaded;
  }
  once(event: string, handler: Handler): void {
    const run: Handler = (value) => {
      this.off(event, run);
      handler(value);
    };
    this.on(event, run);
  }
  getZoom(): number {
    return fake.zoom;
  }
  getCenter(): { lng: number; lat: number } {
    return { lng: 1.5, lat: 43.6 };
  }
  project(point: unknown): { x: number; y: number } {
    if (Array.isArray(point) && typeof point[1] === 'number')
      return { x: 0, y: point[1] };
    return { x: 0, y: 0 };
  }
  getCanvas(): HTMLCanvasElement {
    return fake.canvas;
  }
  getContainer(): HTMLElement | null {
    return this.container;
  }
  off(event: string, handler: Handler): void {
    fake.handlers.set(
      event,
      fake.handlers.get(event)?.filter((item) => item !== handler) ?? [],
    );
  }
  jumpTo(options: unknown): void {
    fake.jumps.push(options);
  }
  fitBounds(bounds: unknown, options: unknown): void {
    fake.fits.push({ bounds, options });
  }
  queryRenderedFeatures(
    bounds: [[number, number], [number, number]] | { x: number; y: number },
    options?: { layers: string[] },
  ): unknown[] {
    if (options?.layers !== undefined) fake.queryLayers.push(options.layers);
    if (options?.layers.includes('communes-labels') && Array.isArray(bounds)) {
      const [[, top], [, bottom]] = bounds;
      return fake.communeRows
        .filter((y) => y >= top && y <= bottom)
        .map((y) => ({ geometry: { type: 'Point', coordinates: [0, y] } }));
    }
    return fake.features;
  }
  /** Like MapLibre, removing the map erases the position from the URL. */
  remove(): void {
    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search,
    );
  }
}

export { FakeMap as Map };

export function greenIgnPlan(...extraLayers: unknown[]): unknown[] {
  return [
    expect.objectContaining({
      layers: [
        expect.objectContaining({
          type: 'background',
          paint: { 'background-color': '#bcd3a6' },
        }),
        expect.objectContaining({
          id: 'bckgrd',
          paint: {
            'fill-color': '#bcd3a6',
            'fill-outline-color': '#bcd3a6',
            'fill-opacity': 1,
          },
        }),
        ...extraLayers,
      ],
    }),
  ];
}
