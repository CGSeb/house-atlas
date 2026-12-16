'use client';

import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { publicEnv } from '@/lib/public-env';
import { zoneBounds } from '@/lib/zone-outline';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

interface NeighbourhoodBaseMapProps {
  path: string;
}

export function NeighbourhoodBaseMap({ path }: NeighbourhoodBaseMapProps) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = container.current;
    const bounds = zoneBounds(path);
    if (element === null || bounds === null) return;
    const map = new MapLibreMap({
      container: element,
      style: publicEnv.NEXT_PUBLIC_MAP_STYLE_URL,
      bounds,
      interactive: false,
      attributionControl: false,
    });
    map.on('resize', () => map.fitBounds(bounds, { animate: false }));
    return () => map.remove();
  }, [path]);

  return (
    <div aria-hidden className="absolute inset-0">
      <div ref={container} className="size-full" />
    </div>
  );
}
