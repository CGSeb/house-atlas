"use client";

import { useEffect, useRef } from "react";
import { Map as MapLibreMap, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// Fond de plan vectoriel de l'IGN (Géoplateforme), libre et sans clé.
const STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL ??
  "https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/standard.json";

// Copié dans public/ par scripts/copy-maplibre-worker.mjs.
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

/** Carte plein cadre centrée sur la France métropolitaine. */
export function FranceMap() {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;
    const map = new MapLibreMap({
      container: container.current,
      style: STYLE_URL,
      center: [2.35, 46.6],
      zoom: 5,
      attributionControl: { compact: true },
    });
    map.addControl(new NavigationControl(), "top-right");
    return () => map.remove();
  }, []);

  // MapLibre impose `position: relative` à son conteneur : le positionnement
  // plein cadre se fait donc sur un élément parent.
  return (
    <div className="absolute inset-0">
      <div
        ref={container}
        className="size-full"
        role="region"
        aria-label="Carte de France"
      />
    </div>
  );
}
