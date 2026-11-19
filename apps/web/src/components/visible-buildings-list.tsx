import { type RefObject, useLayoutEffect, useRef } from 'react';
import { energyColor } from '@/lib/energy-labels';
import { useRovingList } from '@/lib/use-roving-list';
import {
  VISIBLE_BUILDINGS_LIMIT,
  type VisibleBuilding,
} from '@/lib/visible-buildings';

interface VisibleBuildingsListProps {
  buildings: VisibleBuilding[];
  selectedRnbId: string | null;
  onChoose: (rnbId: string) => void;
  /** Called when the list leaves the page while it holds the focus, to put the focus elsewhere. */
  onLeave?: () => void;
}

function buildingName({ rnbId, energyLabel }: VisibleBuilding): string {
  const label =
    energyLabel !== null && energyColor(energyLabel) !== undefined
      ? `étiquette énergie ${energyLabel}`
      : 'aucun DPE publié';
  return `Bâtiment ${rnbId}, ${label}`;
}

function summary(count: number): string {
  if (count === 1) return '1 bâtiment visible sur la carte.';
  const nearest =
    count === VISIBLE_BUILDINGS_LIMIT ? ', les plus proches du centre' : '';
  return `${count} bâtiments visibles sur la carte${nearest}.`;
}

function useFocusRescue(
  container: RefObject<HTMLElement | null>,
  onLeave: (() => void) | undefined,
): void {
  const leave = useRef(onLeave);
  useLayoutEffect(() => {
    leave.current = onLeave;
  });
  useLayoutEffect(() => {
    const element = container.current;
    return () => {
      if (element?.contains(document.activeElement)) leave.current?.();
    };
  }, [container]);
}

/**
 * The buildings drawn on the map, nearest to its center first, as buttons:
 * the keyboard way to open one. The list is a single tab stop walked with the
 * arrow keys. Render it only when it has buildings.
 */
export function VisibleBuildingsList({
  buildings,
  selectedRnbId,
  onChoose,
  onLeave,
}: VisibleBuildingsListProps) {
  const nav = useRef<HTMLElement>(null);
  const { list, itemProps } = useRovingList(
    buildings.map(({ rnbId }) => rnbId),
    selectedRnbId,
  );
  useFocusRescue(nav, onLeave);

  return (
    <nav
      ref={nav}
      aria-label="Bâtiments visibles"
      className="shrink overflow-y-auto rounded-lg border border-border bg-surface-raised p-3 text-sm text-foreground shadow-lg"
    >
      <h2 className="font-semibold">Bâtiments visibles</h2>
      <p className="text-xs text-muted">
        {`${summary(buildings.length)} Flèches haut et bas pour parcourir.`}
      </p>
      <ul ref={list} className="mt-1">
        {buildings.map((building) => (
          <li key={building.rnbId}>
            <button
              type="button"
              {...itemProps(building.rnbId)}
              aria-current={
                building.rnbId === selectedRnbId ? 'true' : undefined
              }
              onClick={() => onChoose(building.rnbId)}
              className="w-full rounded px-1 py-0.5 text-left underline-offset-2 hover:underline aria-[current=true]:font-semibold aria-[current=true]:text-accent"
            >
              {buildingName(building)}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
