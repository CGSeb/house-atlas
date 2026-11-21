import type { Building } from '@house-atlas/shared';
import { type RefObject, useEffect, useRef } from 'react';
import { DwellingLink } from '@/components/dwelling-link';
import { EnergyLabelBadge } from '@/components/energy-label-badge';
import { MISSING } from '@/lib/missing-data';
import {
  type BuildingSelection,
  otherAddresses,
} from '@/lib/use-building-selection';
import { Button } from '@/components/button';

interface BuildingPanelProps {
  selection: BuildingSelection;
  onClose: () => void;
  focusRequest?: number | null;
}

function addressSummary({ addresses }: Building): string {
  const [first] = addresses;
  if (first === undefined) return 'Aucune adresse';
  const others = otherAddresses(addresses);
  return others === null ? first.label : `${first.label} (${others})`;
}

function BuildingFacts({ building }: { building: Building }) {
  const [first] = building.addresses;
  return (
    <>
      <BuildingFactList building={building} />
      {first === undefined ? null : <DwellingLink addressId={first.id} />}
    </>
  );
}

function BuildingFactList({ building }: { building: Building }) {
  return (
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
      <dt className="text-muted">Adresse</dt>
      <dd>{addressSummary(building)}</dd>
      <dt className="text-muted">Étiquette énergie</dt>
      <dd>
        <EnergyLabelBadge label={building.energyLabel} />
      </dd>
      <dt className="text-muted">Construction</dt>
      <dd>{building.constructionYear ?? MISSING.year}</dd>
      <dt className="text-muted">Identifiant RNB</dt>
      <dd>{building.rnbId}</dd>
    </dl>
  );
}

function SelectionBody({ selection }: { selection: BuildingSelection }) {
  switch (selection.status) {
    case 'loading':
      return (
        <output className="mt-2 block text-muted">
          Chargement du bâtiment…
        </output>
      );
    case 'error':
      return (
        <output className="mt-2 block">
          Les informations de ce bâtiment sont indisponibles pour le moment.
        </output>
      );
    case 'ready':
      return <BuildingFacts building={selection.building} />;
  }
}

function useEscapeToClose(
  panel: RefObject<HTMLElement | null>,
  onClose: () => void,
): void {
  useEffect(() => {
    const close = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      if (panel.current?.contains(document.activeElement)) onClose();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [panel, onClose]);
}

/**
 * What the open data says about the building selected on the map or through one of its addresses.
 * The panel takes the focus each time `focusRequest` changes to a number, and
 * Escape closes it while it holds the focus.
 */
export function BuildingPanel({
  selection,
  onClose,
  focusRequest = null,
}: BuildingPanelProps) {
  const panel = useRef<HTMLElement>(null);
  useEscapeToClose(panel, onClose);

  useEffect(() => {
    if (focusRequest !== null) panel.current?.focus();
  }, [focusRequest]);

  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-label="Bâtiment sélectionné"
      className="absolute bottom-4 left-4 z-10 w-80 rounded-lg border border-border bg-surface-raised p-4 text-sm text-foreground shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">Bâtiment</h2>
        <Button variant="quiet" onClick={onClose} className="-mt-2 -mr-2">
          Fermer
        </Button>
      </div>
      <SelectionBody selection={selection} />
    </section>
  );
}
