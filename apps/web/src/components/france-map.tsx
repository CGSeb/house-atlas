'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { BuildingPanel } from '@/components/building-panel';
import { type Building, connectBuildings } from '@/lib/building-map';
import { publicEnv } from '@/lib/public-env';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

/** Full-frame map centered on mainland France; its position is kept in the URL. */
export function FranceMap() {
  const container = useRef<HTMLElement>(null);
  const initialPosition = useRef<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [building, setBuilding] = useState<Building | null>(null);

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
    connectBuildings(map, window.location.origin, setBuilding);
    return () => map.remove();
  }, []);

  // MapLibre forces `position: relative` on its container, so the full-frame
  // positioning is done on a parent element.
  return (
    <div className="absolute inset-0">
      <section
        ref={container}
        className="size-full"
        aria-label="Carte de France"
        aria-busy={busy}
      />
      {building === null ? null : (
        <BuildingPanel building={building} onClose={() => setBuilding(null)} />
      )}
    </div>
  );
}
