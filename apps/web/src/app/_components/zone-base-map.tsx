'use client';

import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { onWhiteBackground } from '@/lib/plan-background';
import { publicEnv } from '@/lib/public-env';
import { type ZoneBounds, zoneBounds } from '@/lib/zone-outline';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

interface ZoneBaseMapProps {
  path: string;
}

function stillMap(
  container: HTMLDivElement,
  bounds: ZoneBounds,
): MapLibreMap | null {
  try {
    return new MapLibreMap({
      container,
      style: publicEnv.NEXT_PUBLIC_MAP_STYLE_URL,
      transformStyle: onWhiteBackground,
      bounds,
      interactive: false,
      attributionControl: false,
    });
  } catch {
    return null;
  }
}

export function ZoneBaseMap({ path }: ZoneBaseMapProps) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = container.current;
    const bounds = zoneBounds(path);
    if (element === null || bounds === null) return;
    const map = stillMap(element, bounds);
    if (map === null) return;
    map.on('resize', () => map.fitBounds(bounds, { animate: false }));
    return () => map.remove();
  }, [path]);

  return (
    <div aria-hidden className="absolute inset-0">
      <div ref={container} className="size-full" />
    </div>
  );
}
