'use client';

import { useCallback, useRef } from 'react';
import { type Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { AddressSuggestion } from '@house-atlas/shared';
import { AddressPanel } from '@/components/address-panel';
import { AddressSearch } from '@/components/address-search';
import { BuildingPanel } from '@/components/building-panel';
import { MapFilters } from '@/components/map-filters';
import { NeighbourhoodPanel } from '@/components/neighbourhood-panel';
import { VisibleNeighbourhoods } from '@/components/visible-neighbourhoods';
import { connectBuildings } from '@/lib/building-map';
import { useSearchPrefill } from '@/lib/use-address-search-field';
import type { BuildingSelection } from '@/lib/use-building-selection';
import { useFranceMap } from '@/lib/use-france-map';
import { useMapFilters } from '@/lib/use-map-filters';
import { useMapSelection } from '@/lib/use-map-selection';
import {
  selectedCode,
  useNeighbourhoodSelection,
} from '@/lib/use-neighbourhood-selection';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

const ADDRESS_ZOOM = 18;

interface SelectedPanelProps {
  selection: BuildingSelection | null;
  addressOnly: AddressSuggestion | null;
  onClose: () => void;
}

function SelectedPanel({
  selection,
  addressOnly,
  onClose,
}: SelectedPanelProps) {
  if (selection !== null) {
    return <BuildingPanel selection={selection} onClose={onClose} />;
  }
  if (addressOnly !== null) {
    return <AddressPanel address={addressOnly} onClose={onClose} />;
  }
  return null;
}

interface SideColumnProps {
  neighbourhoods: ReturnType<typeof useNeighbourhoodSelection>;
  filters: ReturnType<typeof useMapFilters>;
}

/** The panels stacked at the top right of the map, in their tab order. */
function SideColumn({ neighbourhoods, filters }: SideColumnProps) {
  return (
    <div className="pointer-events-none absolute top-28 right-2.5 bottom-4 z-10 flex w-64 flex-col items-stretch gap-2 *:pointer-events-auto *:min-h-0">
      <VisibleNeighbourhoods
        neighbourhoods={neighbourhoods.visible}
        selectedCode={selectedCode(neighbourhoods.selection)}
        onSelect={neighbourhoods.select}
      />
      <MapFilters
        filters={filters.filters}
        onChange={filters.setFilters}
        buildingsShown={filters.buildingsShown}
      />
    </div>
  );
}

/** Full-frame map centered on mainland France; its position is kept in the URL. */
export function FranceMap() {
  const container = useRef<HTMLElement>(null);
  const search = useSearchPrefill();
  const { panel, pick, choose } = useMapSelection(search.showAddresses);
  const closeBuilding = useCallback(() => pick(null), [pick]);
  const neighbourhoods = useNeighbourhoodSelection(closeBuilding);
  const { connect } = neighbourhoods;
  const filters = useMapFilters();
  const { currentFilters, connect: connectFilters } = filters;

  const connectLayers = useCallback(
    (map: MapLibreMap): void => {
      const { origin } = window.location;
      connectBuildings(
        map,
        { origin, filters: () => currentFilters.current },
        pick,
      );
      connectFilters(map);
      connect(map, origin);
    },
    [pick, connect, currentFilters, connectFilters],
  );
  const { mapRef, busy } = useFranceMap(container, connectLayers);

  const showAddress = (suggestion: AddressSuggestion): void => {
    neighbourhoods.select(null);
    choose(suggestion);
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
      <SideColumn neighbourhoods={neighbourhoods} filters={filters} />
      <section
        ref={container}
        className="size-full"
        aria-label="Carte de France"
        aria-busy={busy}
      />
      <SelectedPanel {...panel} />
      {neighbourhoods.selection === null ? null : (
        <NeighbourhoodPanel
          selection={neighbourhoods.selection}
          onClose={() => neighbourhoods.select(null)}
        />
      )}
    </div>
  );
}
