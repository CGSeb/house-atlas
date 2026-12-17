'use client';

import { useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { drawSituation } from '@/lib/building-map';
import { onWhiteBackground } from '@/lib/plan-background';
import { publicEnv } from '@/lib/public-env';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

const SITUATION_ZOOM = 17;

interface SituationMapProps {
  longitude: number;
  latitude: number;
  rnbId: string | null;
}

function accentColor(): string | undefined {
  const color = getComputedStyle(document.documentElement)
    .getPropertyValue('--accent')
    .trim();
  return color === '' ? undefined : color;
}

export function SituationMap({
  longitude,
  latitude,
  rnbId,
}: SituationMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    const element = container.current;
    if (element === null) return;
    const map = new MapLibreMap({
      container: element,
      style: publicEnv.NEXT_PUBLIC_MAP_STYLE_URL,
      transformStyle: onWhiteBackground,
      center: [longitude, latitude],
      zoom: SITUATION_ZOOM,
      interactive: false,
      attributionControl: false,
    });
    drawSituation(map, { origin: window.location.origin, rnbId });
    const color = accentColor();
    new Marker(color === undefined ? {} : { color })
      .setLngLat([longitude, latitude])
      .addTo(map);
    map.on('idle', () => setBusy(false));
    return () => map.remove();
  }, [longitude, latitude, rnbId]);

  return (
    <figure
      ref={container}
      aria-label={
        rnbId === null
          ? 'Petite carte : l’adresse, marquée, parmi les bâtiments coloriés par leur étiquette énergie'
          : 'Petite carte : le bâtiment de l’adresse, encadré, parmi les bâtiments coloriés par leur étiquette énergie'
      }
      aria-busy={busy}
      className="h-56 w-full overflow-hidden rounded-xl border border-border bg-surface-sunken"
    />
  );
}
