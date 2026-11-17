'use client';

import { useEffect, useRef } from 'react';
import {
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL ??
  'https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/standard.json';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

/** Full-frame map centered on mainland France. */
export function FranceMap() {
  const container = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!container.current) return;
    const map = new MapLibreMap({
      container: container.current,
      style: STYLE_URL,
      center: [2.35, 46.6],
      zoom: 5,
      attributionControl: { compact: true },
    });
    map.addControl(new NavigationControl(), 'top-right');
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
      />
    </div>
  );
}
