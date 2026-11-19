import { useId, useState } from 'react';
import { energyColor } from '@/lib/energy-labels';
import {
  VISIBLE_BUILDINGS_LIMIT,
  type VisibleBuilding,
} from '@/lib/visible-buildings';

interface VisibleBuildingsListProps {
  buildings: VisibleBuilding[];
  selectedRnbId: string | null;
  onChoose: (rnbId: string) => void;
  defaultOpen?: boolean;
}

const BOX =
  'rounded-lg border border-border bg-surface-raised text-sm text-foreground shadow-lg';

function buildingName(
  { rnbId, energyLabel }: VisibleBuilding,
  selectedRnbId: string | null,
): string {
  const label =
    energyLabel !== null && energyColor(energyLabel) !== undefined
      ? `étiquette énergie ${energyLabel}`
      : 'aucun DPE publié';
  const selected = rnbId === selectedRnbId ? ', sélectionné' : '';
  return `Bâtiment ${rnbId}, ${label}${selected}`;
}

function summary(count: number): string {
  if (count === 0) return 'Aucun bâtiment visible sur la carte.';
  if (count === 1) return '1 bâtiment visible sur la carte.';
  const nearest =
    count === VISIBLE_BUILDINGS_LIMIT ? ', les plus proches du centre' : '';
  return `${count} bâtiments visibles sur la carte${nearest}.`;
}

/**
 * The buildings drawn on the map, as buttons that open their panel without a mouse.
 * Closed, only its toggle exists, and it shows on screen only while it holds the focus.
 */
export function VisibleBuildingsList({
  buildings,
  selectedRnbId,
  onChoose,
  defaultOpen = false,
}: VisibleBuildingsListProps) {
  const [open, setOpen] = useState(defaultOpen);
  const listId = useId();

  return (
    <nav aria-label="Bâtiments visibles" className="flex flex-col items-end">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen(!open)}
        className={`${BOX} cursor-pointer px-3 py-2 underline ${open ? '' : 'sr-only focus:not-sr-only'}`}
      >
        Lister les bâtiments visibles
      </button>
      {open ? (
        <div id={listId} className={`${BOX} mt-1 w-full p-2`}>
          <p className="px-1 text-muted">{summary(buildings.length)}</p>
          {buildings.length === 0 ? null : (
            <ul className="mt-1 max-h-[40dvh] overflow-y-auto">
              {buildings.map((building) => (
                <li key={building.rnbId}>
                  <button
                    type="button"
                    onClick={() => onChoose(building.rnbId)}
                    className="w-full cursor-pointer rounded px-2 py-1 text-left hover:underline focus:bg-accent focus:text-background focus:underline"
                  >
                    {buildingName(building, selectedRnbId)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </nav>
  );
}
