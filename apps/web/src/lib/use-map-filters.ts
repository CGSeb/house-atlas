import type { Map as MapLibreMap } from 'maplibre-gl';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { filterBuildings } from '@/lib/building-map';
import { type MapFilters, readFilters, writeFilters } from '@/lib/map-filters';
import { type MapView, viewAt } from '@/lib/map-view';

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

/** Only the filter parameters, so that other parameters of the URL do not redraw the buildings. */
const currentSearch = (): string =>
  writeFilters('', readFilters(window.location.search));
const serverSearch = (): string => '';

/**
 * The map filters, kept in the query string so that they survive a reload,
 * and applied to the buildings of the map. The map position stays in the
 * hash, which this never touches. `connect` hands it the map, whose buildings
 * read `currentFilters` when they are first drawn; `buildingsShown` is false
 * while the map is zoomed out to the neighbourhoods.
 */
export function useMapFilters() {
  const search = useSyncExternalStore(subscribe, currentSearch, serverSearch);
  const filters = useMemo(() => readFilters(search), [search]);
  const currentFilters = useRef(filters);
  const map = useRef<MapLibreMap | null>(null);
  const [view, setView] = useState<MapView>('overview');
  const buildingsShown = view === 'houses';

  useEffect(() => {
    currentFilters.current = filters;
    if (map.current !== null) filterBuildings(map.current, filters);
  }, [filters]);

  const connect = useCallback((next: MapLibreMap): void => {
    map.current = next;
    const track = (): void => setView(viewAt(next.getZoom()));
    track();
    next.on('zoom', track);
    next.on('load', track);
    next.on('zoomend', track);
  }, []);

  const setFilters = useCallback((next: MapFilters): void => {
    const url = new URL(window.location.href);
    url.search = writeFilters(url.search, next);
    // A null state lets the App Router copy its own state and sync its URL.
    window.history.replaceState(null, '', url);
    for (const listener of listeners) listener();
  }, []);

  return { filters, setFilters, currentFilters, connect, buildingsShown, view };
}
