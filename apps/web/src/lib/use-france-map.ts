import {
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import { type RefObject, useEffect, useRef, useState } from 'react';
import { type BuildingLayers, connectBuildings } from '@/lib/building-map';
import { publicEnv } from '@/lib/public-env';
import {
  type VisibleBuilding,
  sameBuildings,
  visibleBuildings,
} from '@/lib/visible-buildings';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

interface FranceMapOptions {
  container: RefObject<HTMLElement | null>;
  selectedRnbId: string | null;
  onPick: (rnbId: string | null) => void;
}

/**
 * A MapLibre map of mainland France in `container`, its position kept in the URL.
 * It outlines the selected building, reports clicked ones to `onPick`, and lists the buildings it draws.
 */
export function useFranceMap({
  container,
  selectedRnbId,
  onPick,
}: FranceMapOptions) {
  const mapRef = useRef<MapLibreMap | null>(null);
  const layers = useRef<BuildingLayers | null>(null);
  const initialPosition = useRef<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [buildings, setBuildings] = useState<VisibleBuilding[] | null>(null);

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
    map.on('idle', () => {
      setBusy(false);
      const next = visibleBuildings(map);
      setBuildings((current) =>
        sameBuildings(current, next) ? current : next,
      );
    });
    layers.current = connectBuildings(map, window.location.origin, onPick);
    mapRef.current = map;
    return () => {
      mapRef.current = null;
      layers.current = null;
      map.remove();
    };
  }, [container, onPick]);

  useEffect(() => {
    layers.current?.highlight(selectedRnbId);
  }, [selectedRnbId]);

  return { mapRef, busy, buildings };
}
