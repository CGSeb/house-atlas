'use client';

import { useEffect, useRef } from 'react';
import type { Map as MapLibreMap, MapOptions } from 'maplibre-gl';
import { onGreenPlan } from '@/lib/green-plan';
import { publicEnv } from '@/lib/public-env';
import { type ZoneBounds, zoneBounds } from '@/lib/zone-outline';

interface MapModule {
  Map: new (options: MapOptions) => MapLibreMap;
  setWorkerUrl: (url: string) => void;
}

interface ZoneBaseMapProps {
  path: string;
}

async function loadMapModule(): Promise<MapModule | null> {
  try {
    const mapModule = await import('maplibre-gl');
    await import('maplibre-gl/dist/maplibre-gl.css');
    return mapModule;
  } catch {
    return null;
  }
}

function stillMap(
  mapModule: MapModule,
  container: HTMLDivElement,
  bounds: ZoneBounds,
): MapLibreMap | null {
  try {
    mapModule.setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');
    return new mapModule.Map({
      container,
      style: publicEnv.NEXT_PUBLIC_MAP_STYLE_URL,
      transformStyle: onGreenPlan,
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
    let disposed = false;
    let map: MapLibreMap | null = null;

    const draw = async (): Promise<void> => {
      const mapModule = await loadMapModule();
      if (disposed || mapModule === null) return;
      const created = stillMap(mapModule, element, bounds);
      if (created === null) return;
      map = created;
      created.on('resize', () => created.fitBounds(bounds, { animate: false }));
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'undefined') {
      void draw();
    } else {
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer?.disconnect();
        void draw();
      });
      observer.observe(element);
    }

    return () => {
      disposed = true;
      observer?.disconnect();
      map?.remove();
    };
  }, [path]);

  return (
    <div aria-hidden className="absolute inset-0">
      <div ref={container} className="size-full" />
    </div>
  );
}
