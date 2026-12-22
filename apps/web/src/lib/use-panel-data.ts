import { useState } from 'react';
import type { VisibleNeighbourhood } from '@/lib/neighbourhood-map';
import { fetchNeighbourhoodSummary } from '@/lib/neighbourhood-summary';
import { fetchBuilding } from '@/lib/use-building-selection';
import { useCachedLoads } from '@/lib/use-cached-loads';
import { useFocusOrigin } from '@/lib/use-focus-origin';
import type { VisibleBuilding } from '@/lib/visible-buildings';

interface PanelView {
  buildingsShown: boolean;
  neighbourhoods: VisibleNeighbourhood[];
  centre: VisibleNeighbourhood | null | undefined;
  buildings: VisibleBuilding[];
  listOpen: boolean;
  showPrices: boolean;
}

function neighbourhoodCodes({
  buildingsShown,
  neighbourhoods,
  centre,
  showPrices,
}: PanelView): string[] {
  if (buildingsShown)
    return centre === null || centre === undefined ? [] : [centre.code];
  return showPrices ? neighbourhoods.map(({ code }) => code) : [];
}

export function usePanelData(view: PanelView) {
  const summaryOf = useCachedLoads(
    neighbourhoodCodes(view),
    fetchNeighbourhoodSummary,
  );
  const buildingOf = useCachedLoads(
    view.listOpen ? view.buildings.map(({ rnbId }) => rnbId) : [],
    fetchBuilding,
  );
  const addressOf = (rnbId: string): string | null => {
    const state = buildingOf(rnbId);
    return state.status === 'ready'
      ? (state.data.addresses[0]?.label ?? null)
      : null;
  };
  return { summaryOf, addressOf };
}

export function useBuildingsList(buildings: VisibleBuilding[]) {
  const [open, setOpen] = useState(false);
  const { remember, restore } = useFocusOrigin();
  const available = buildings.length > 0;
  if (open && !available) setOpen(false);

  const show = (): void => {
    remember();
    setOpen(true);
  };

  const close = (fallback?: HTMLElement): void => {
    setOpen(false);
    restore(fallback);
  };

  return { open: open && available, show, close };
}
