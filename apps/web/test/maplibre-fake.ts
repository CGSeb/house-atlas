import { act } from '@testing-library/react';
import { vi } from 'vitest';

type Handler = (event?: unknown) => void;

/** What the fake map was asked to do, and the features it answers with. */
export const fake = {
  handlers: new Map<string, Handler[]>(),
  layers: [] as string[],
  filters: [] as unknown[],
  options: [] as unknown[],
  features: [] as unknown[],
  sources: [] as unknown[],
  hashes: [] as string[],
  jumps: [] as unknown[],
};

export function resetFake(): void {
  fake.handlers.clear();
  for (const list of [
    fake.layers,
    fake.filters,
    fake.options,
    fake.features,
    fake.sources,
    fake.hashes,
    fake.jumps,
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

class FakeMap {
  constructor(options: unknown) {
    fake.options.push(options);
    fake.hashes.push(window.location.hash);
  }
  addControl(): void {}
  addLayer({ id }: { id: string }): void {
    fake.layers.push(id);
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
  jumpTo(options: unknown): void {
    fake.jumps.push(options);
  }
  queryRenderedFeatures(): unknown[] {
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
