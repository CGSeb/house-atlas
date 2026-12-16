'use client';

import { type ReactNode, type RefObject, useCallback, useRef } from 'react';
import { type Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  type AddressSuggestion,
  NeighbourhoodPricesSchema,
  NeighbourhoodRentsSchema,
} from '@house-atlas/shared';
import { AddressPanel } from '@/components/address-panel';
import { BuildingPanel } from '@/components/building-panel';
import { MapFilters } from '@/components/map-filters';
import { NeighbourhoodPanel } from '@/components/neighbourhood-panel';
import { SiteHeader } from '@/components/site-header';
import { VisibleBuildingsList } from '@/components/visible-buildings-list';
import { VisibleNeighbourhoods } from '@/components/visible-neighbourhoods';
import { useSearchPrefill } from '@/lib/use-address-search-field';
import { useBuildingLayer } from '@/lib/use-building-layer';
import {
  type BuildingSelection,
  selectedRnbId,
} from '@/lib/use-building-selection';
import { useFranceMap } from '@/lib/use-france-map';
import { useMapFilters } from '@/lib/use-map-filters';
import { useMapSelection } from '@/lib/use-map-selection';
import { useNeighbourhoodData } from '@/lib/use-neighbourhood-data';
import {
  selectedCode,
  useNeighbourhoodSelection,
} from '@/lib/use-neighbourhood-selection';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

const ADDRESS_ZOOM = 18;

interface SelectedPanelProps {
  selection: BuildingSelection | null;
  addressOnly: AddressSuggestion | null;
  focusRequest: number | null;
  onClose: () => void;
}

function SelectedPanel({
  selection,
  addressOnly,
  focusRequest,
  onClose,
}: SelectedPanelProps) {
  if (selection !== null) {
    return (
      <BuildingPanel
        key={selectedRnbId(selection)}
        selection={selection}
        focusRequest={focusRequest}
        onClose={onClose}
      />
    );
  }
  if (addressOnly !== null) {
    return <AddressPanel address={addressOnly} onClose={onClose} />;
  }
  return null;
}

interface SideColumnProps {
  buildings: ReactNode;
  neighbourhoods: ReturnType<typeof useNeighbourhoodSelection>;
  filters: ReturnType<typeof useMapFilters>;
}

/** The panels stacked at the top right of the map, in their tab order. */
function SideColumn({ buildings, neighbourhoods, filters }: SideColumnProps) {
  return (
    <div className="pointer-events-none absolute top-28 right-2.5 bottom-4 z-10 flex w-64 flex-col items-stretch gap-2 *:pointer-events-auto *:min-h-0">
      {buildings}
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

/**
 * The map and what it shows: the building, address or neighbourhood
 * selected, the filters, and the buildings in view.
 */
function useMapLayers(container: RefObject<HTMLElement | null>) {
  const search = useSearchPrefill();
  const selection = useMapSelection(search.showAddresses);
  const { pick } = selection;
  const closeBuilding = useCallback(() => pick(null), [pick]);
  const neighbourhoods = useNeighbourhoodSelection(closeBuilding);
  const { connect } = neighbourhoods;
  const code = selectedCode(neighbourhoods.selection);
  const prices = useNeighbourhoodData(
    code,
    'prices',
    NeighbourhoodPricesSchema,
  );
  const rents = useNeighbourhoodData(code, 'rents', NeighbourhoodRentsSchema);
  const filters = useMapFilters();
  const { currentFilters, connect: connectFilters } = filters;
  const selected = selectedRnbId(selection.selection);
  const buildings = useBuildingLayer(selected, pick);
  const { connect: connectBuildings } = buildings;

  const connectLayers = useCallback(
    (map: MapLibreMap): void => {
      const { origin } = window.location;
      connectBuildings(map, { origin, filters: () => currentFilters.current });
      connectFilters(map);
      connect(map, origin);
    },
    [connectBuildings, connect, currentFilters, connectFilters],
  );
  const { mapRef, busy } = useFranceMap(container, connectLayers);
  return {
    search,
    selection,
    selected,
    neighbourhoods,
    prices,
    rents,
    filters,
    visible: buildings.visible,
    mapRef,
    busy,
  };
}

function addressShower({
  neighbourhoods,
  selection,
  mapRef,
}: ReturnType<typeof useMapLayers>) {
  return (suggestion: AddressSuggestion): void => {
    neighbourhoods.select(null);
    selection.choose(suggestion);
    mapRef.current?.jumpTo({
      center: [suggestion.longitude, suggestion.latitude],
      zoom: ADDRESS_ZOOM,
    });
  };
}

interface FranceMapProps {
  banner?: ReactNode;
}

export function FranceMap({ banner }: FranceMapProps) {
  const container = useRef<HTMLElement>(null);
  const map = useMapLayers(container);
  const { search, selection, neighbourhoods, mapRef } = map;

  // MapLibre forces `position: relative` on its container, so the full-frame
  // positioning is done on a parent element.
  return (
    <>
      <SiteHeader
        brandAsHeading
        onMap
        prefill={{ key: search.key, value: search.prefill }}
        onSelectAddress={addressShower(map)}
      />
      {banner}
      <main className="relative min-h-0 flex-1">
        <div className="absolute inset-0">
          <SideColumn
            buildings={
              map.visible.length === 0 ? null : (
                <VisibleBuildingsList
                  buildings={map.visible}
                  selectedRnbId={map.selected}
                  onChoose={(rnbId) => selection.pick(rnbId, true)}
                  onLeave={() => mapRef.current?.getCanvas().focus()}
                />
              )
            }
            neighbourhoods={neighbourhoods}
            filters={map.filters}
          />
          <section
            ref={container}
            className="size-full"
            aria-label="Carte de France"
            aria-busy={map.busy}
          />
          <SelectedPanel
            selection={selection.selection}
            addressOnly={selection.addressOnly}
            focusRequest={selection.focusRequest}
            onClose={() => selection.close(mapRef.current?.getCanvas())}
          />
          {neighbourhoods.selection === null ? null : (
            <NeighbourhoodPanel
              selection={neighbourhoods.selection}
              prices={map.prices}
              rents={map.rents}
              onClose={() => neighbourhoods.select(null)}
            />
          )}
        </div>
      </main>
    </>
  );
}
