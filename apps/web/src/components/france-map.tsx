'use client';

import { type ReactNode, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { AddressPanel } from '@/components/address-panel';
import { BuildingPanel } from '@/components/building-panel';
import { CentreNeighbourhood } from '@/components/centre-neighbourhood';
import { CommunePanel } from '@/components/commune-panel';
import { MapFilters } from '@/components/map-filters';
import { NeighbourhoodPriceToggle } from '@/components/neighbourhood-price-toggle';
import { MapViews } from '@/components/map-views';
import { changeView } from '@/lib/map-view';
import { MapPanel } from '@/components/map-panel';
import { NeighbourhoodPanel } from '@/components/neighbourhood-panel';
import { SiteHeader } from '@/components/site-header';
import { ThreeDButton } from '@/components/three-d-button';
import { VisibleBuildingsList } from '@/components/visible-buildings-list';
import { VisibleCommunes } from '@/components/visible-communes';
import { VisibleNeighbourhoods } from '@/components/visible-neighbourhoods';
import { selectedRnbId } from '@/lib/use-building-selection';
import { selectedCommuneCode } from '@/lib/use-commune-selection';
import {
  type MapLayers,
  addressShower,
  selectionKey,
  useMapLayers,
} from '@/lib/use-map-layers';
import type { NeighbourhoodSummary } from '@/lib/neighbourhood-summary';
import { selectedCode } from '@/lib/use-neighbourhood-selection';
import type { DataState } from '@/lib/use-neighbourhood-data';
import { useBuildingsList, usePanelData } from '@/lib/use-panel-data';
import { useNeighbourhoodLabels } from '@/lib/use-neighbourhood-labels';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

interface ViewProps {
  map: MapLayers;
  canvas: () => HTMLElement | undefined;
}

function CommuneView({ map, canvas }: ViewProps) {
  const { communes, communeData } = map;
  if (communes.selection === null) return null;
  return (
    <CommunePanel
      key={selectedCommuneCode(communes.selection)}
      selection={communes.selection}
      focusRequest={communes.focusRequest}
      prices={communeData.prices}
      rents={communeData.rents}
      onClose={() => communes.close(canvas())}
    />
  );
}

function SelectedView({ map, canvas }: ViewProps) {
  const { selection, neighbourhoods } = map;
  if (selection.selection !== null) {
    return (
      <BuildingPanel
        key={selectedRnbId(selection.selection)}
        selection={selection.selection}
        focusRequest={selection.focusRequest}
        onClose={() => selection.close(canvas())}
      />
    );
  }
  if (selection.addressOnly !== null) {
    return (
      <AddressPanel
        address={selection.addressOnly}
        onClose={() => selection.close(canvas())}
      />
    );
  }
  if (neighbourhoods.selection === null) {
    return <CommuneView map={map} canvas={canvas} />;
  }
  return (
    <NeighbourhoodPanel
      key={selectedCode(neighbourhoods.selection)}
      selection={neighbourhoods.selection}
      focusRequest={neighbourhoods.focusRequest}
      prices={map.prices}
      rents={map.rents}
      onClose={() => neighbourhoods.close(canvas())}
    />
  );
}

type SummaryOf = (code: string) => DataState<NeighbourhoodSummary>;

function NeighbourhoodListView({
  map,
  code,
  summaryOf,
}: {
  map: MapLayers;
  code: string | null;
  summaryOf: SummaryOf;
}) {
  const { communes, neighbourhoods } = map;
  return (
    <>
      <VisibleCommunes
        communes={communes.visible}
        selectedCode={selectedCommuneCode(communes.selection)}
        onSelect={communes.pick}
      />
      <VisibleNeighbourhoods
        neighbourhoods={neighbourhoods.visible}
        selectedCode={code}
        onSelect={neighbourhoods.pick}
        summaryOf={summaryOf}
        communesListed={communes.visible.length > 0}
      />
    </>
  );
}

function DefaultView({
  map,
  canvas,
  showPrices,
}: ViewProps & { showPrices: boolean }) {
  const { neighbourhoods, selection, filters } = map;
  const list = useBuildingsList(map.visible);
  const data = usePanelData({
    buildingsShown: filters.buildingsShown,
    neighbourhoods: neighbourhoods.visible,
    centre: neighbourhoods.centre,
    buildings: map.visible,
    listOpen: list.open,
  });
  const code = selectedCode(neighbourhoods.selection);
  useNeighbourhoodLabels({
    ref: map.mapRef,
    view: neighbourhoods,
    selected: code,
    summaryOf: data.summaryOf,
    showPrices,
  });
  if (!filters.buildingsShown)
    return (
      <NeighbourhoodListView map={map} code={code} summaryOf={data.summaryOf} />
    );
  const { centre } = neighbourhoods;
  return (
    <>
      <div hidden={list.open}>
        <CentreNeighbourhood
          centre={centre}
          summary={
            centre === null || centre === undefined
              ? { status: 'loading' }
              : data.summaryOf(centre.code)
          }
          onBrowseBuildings={map.visible.length === 0 ? undefined : list.show}
        />
      </div>
      {list.open ? (
        <VisibleBuildingsList
          buildings={map.visible}
          selectedRnbId={map.selected}
          addressOf={data.addressOf}
          onChoose={(rnbId) => selection.pick(rnbId, true)}
          onClose={() => list.close(canvas())}
          onLeave={() => canvas()?.focus()}
        />
      ) : null}
    </>
  );
}

function MapControls({
  map,
  showPrices,
  onShowPrices,
}: {
  map: MapLayers;
  showPrices: boolean;
  onShowPrices: (checked: boolean) => void;
}) {
  if (map.threeD.slot === null) return null;
  return createPortal(
    <>
      <ThreeDButton pressed={map.threeD.threeD} onToggle={map.threeD.toggle} />
      {map.filters.view === 'neighbourhoods' ? (
        <NeighbourhoodPriceToggle
          checked={showPrices}
          onChange={onShowPrices}
        />
      ) : null}
    </>,
    map.threeD.slot,
  );
}

interface FranceMapProps {
  banner?: ReactNode;
}

export function FranceMap({ banner }: FranceMapProps) {
  const container = useRef<HTMLElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const map = useMapLayers(container);
  const { search, mapRef } = map;
  const canvas = (): HTMLElement | undefined => mapRef.current?.getCanvas();
  const [showPrices, setShowPrices] = useState(false);
  const key = selectionKey(map);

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
      <main className="flex min-h-0 flex-1 panel:relative">
        <div ref={area} className="map-area relative min-w-0 flex-1">
          <MapViews
            view={map.filters.view}
            onChange={(target) => changeView(mapRef.current, target)}
          />
          <div className="absolute inset-0">
            <section
              ref={container}
              className="size-full"
              aria-label="Carte de France"
              aria-busy={map.busy}
            />
          </div>
          <MapControls
            map={map}
            showPrices={showPrices}
            onShowPrices={setShowPrices}
          />
          <MapFilters
            filters={map.filters.filters}
            onChange={map.filters.setFilters}
            view={map.filters.view}
            showPrices={showPrices}
            area={area}
          />
        </div>
        <MapPanel selectionKey={key}>
          <div hidden={key !== null}>
            <DefaultView map={map} canvas={canvas} showPrices={showPrices} />
          </div>
          <SelectedView map={map} canvas={canvas} />
        </MapPanel>
      </main>
    </>
  );
}
