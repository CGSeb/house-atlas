'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { AddressSuggestion } from '@house-atlas/shared';
import { AddressSearch } from '@/components/address-search';
import { BuildingPanel } from '@/components/building-panel';
import { connectBuildings } from '@/lib/building-map';
import { publicEnv } from '@/lib/public-env';
import { useSearchPrefill } from '@/lib/use-address-search-field';
import { useBuildingSelection } from '@/lib/use-building-selection';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

const ADDRESS_ZOOM = 18;

/** Full-frame map centered on mainland France; its position is kept in the URL. */
export function FranceMap() {
  const container = useRef<HTMLElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const initialPosition = useRef<string | null>(null);
  const [busy, setBusy] = useState(true);
  const search = useSearchPrefill();
  const { selection, select } = useBuildingSelection(search.showAddresses);

  useEffect(() => {
    if (!container.current) return;
    // Removing a map erases the URL position, and Strict Mode mounts it twice.
    initialPosition.current ??= window.location.hash;
    if (window.location.hash === '' && initialPosition.current !== '') {
      window.history.replaceState(null, '', initialPosition.current);
    }
    const map = new MapLibreMap({
      container: container.current,
      style: publicEnv.NEXT_PUBLIC_MAP_STYLE_URL,
      center: [2.35, 46.6],
      zoom: 5,
      hash: true,
      attributionControl: { compact: true },
    });
    map.addControl(new NavigationControl(), 'top-right');
    map.on('movestart', () => setBusy(true));
    map.on('idle', () => setBusy(false));
    connectBuildings(map, window.location.origin, (rnbId) => select(rnbId));
    mapRef.current = map;
    return () => {
      mapRef.current = null;
      map.remove();
    };
  }, [select]);

  const showAddress = (suggestion: AddressSuggestion): void => {
    select(suggestion.rnbId, suggestion.id);
    mapRef.current?.jumpTo({
      center: [suggestion.longitude, suggestion.latitude],
      zoom: ADDRESS_ZOOM,
    });
  };

  // MapLibre forces `position: relative` on its container, so the full-frame
  // positioning is done on a parent element.
  return (
    <div className="absolute inset-0">
      <AddressSearch
        key={search.key}
        prefill={search.prefill}
        onSelect={showAddress}
      />
      <section
        ref={container}
        className="size-full"
        aria-label="Carte de France"
        aria-busy={busy}
      />
      {selection === null ? null : (
        <BuildingPanel selection={selection} onClose={() => select(null)} />
      )}
    </div>
  );
}
