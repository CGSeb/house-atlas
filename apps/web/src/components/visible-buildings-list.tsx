import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import { PanelBody, PanelHeader } from '@/components/map-panel';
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
  onClose: () => void;
  addressOf?: (rnbId: string) => string | null;
  onLeave?: () => void;
}

function buildingName(
  { rnbId, energyLabel }: VisibleBuilding,
  address: string | null,
): string {
  const label =
    energyLabel !== null && energyColor(energyLabel) !== undefined
      ? `étiquette énergie ${energyLabel}`
      : 'aucun DPE publié';
  return `${address ?? `Bâtiment ${rnbId}`}, ${label}`;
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

function useFocusOnOpen(list: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    list.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [list]);
}

const noAddress = (): null => null;

export function VisibleBuildingsList({
  buildings,
  selectedRnbId,
  onChoose,
  onClose,
  addressOf = noAddress,
  onLeave,
}: VisibleBuildingsListProps) {
  const nav = useRef<HTMLElement>(null);
  const { list, itemProps } = useRovingList(
    buildings.map(({ rnbId }) => rnbId),
    selectedRnbId,
  );
  useFocusRescue(nav, onLeave);
  useFocusOnOpen(list);

  return (
    <nav ref={nav} aria-label="Bâtiments visibles">
      <PanelHeader
        title="Bâtiments visibles"
        onClose={onClose}
        closeLabel="Fermer la liste"
      >
        <p className="text-sm text-muted">
          {`${summary(buildings.length)} Flèches haut et bas pour parcourir.`}
        </p>
      </PanelHeader>
      <PanelBody>
        <ul ref={list}>
          {buildings.map((building) => (
            <li key={building.rnbId}>
              <button
                type="button"
                {...itemProps(building.rnbId)}
                aria-current={
                  building.rnbId === selectedRnbId ? 'true' : undefined
                }
                onClick={() => onChoose(building.rnbId)}
                className="w-full cursor-pointer rounded-lg px-3 py-2 text-left hover:bg-surface-sunken focus-visible:bg-surface-sunken aria-[current=true]:font-semibold aria-[current=true]:bg-surface-sunken aria-[current=true]:text-accent"
              >
                {buildingName(building, addressOf(building.rnbId))}
              </button>
            </li>
          ))}
        </ul>
      </PanelBody>
    </nav>
  );
}
