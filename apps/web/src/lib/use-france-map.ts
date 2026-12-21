import { THREE_D_PITCH } from '@/lib/map-url';
import { type RefObject, useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, NavigationControl } from 'maplibre-gl';
import { onFrancePlan } from '@/lib/green-plan';
import { publicEnv } from '@/lib/public-env';

/**
 * Creates the map of France in `container`, keeps its position in the URL, and
 * hands it to `connect` to add its layers. `busy` is true while it draws.
 */
export function useFranceMap(
  container: RefObject<HTMLElement | null>,
  connect: (map: MapLibreMap) => void,
) {
  const mapRef = useRef<MapLibreMap | null>(null);
  const initialPosition = useRef<string | null>(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!container.current) return;
    initialPosition.current ??= window.location.hash;
    const forget = window.setTimeout(() => {
      initialPosition.current = null;
    });
    if (window.location.hash === '' && initialPosition.current) {
      window.history.replaceState(null, '', initialPosition.current);
    }
    const map = new MapLibreMap({
      container: container.current,
      style: publicEnv.NEXT_PUBLIC_MAP_STYLE_URL,
      transformStyle: onFrancePlan,
      bounds: [
        [-5.15, 41.33],
        [9.57, 51.09],
      ],
      fitBoundsOptions: { padding: { left: 24, right: 24, top: 0, bottom: 0 } },
      pitch: THREE_D_PITCH,
      hash: true,
      attributionControl: { compact: true },
    });
    map.addControl(new NavigationControl(), 'top-right');
    map.on('movestart', () => setBusy(true));
    map.on('idle', () => setBusy(false));
    connect(map);
    mapRef.current = map;
    return () => {
      window.clearTimeout(forget);
      mapRef.current = null;
      map.remove();
    };
  }, [container, connect]);

  return { mapRef, busy };
}
