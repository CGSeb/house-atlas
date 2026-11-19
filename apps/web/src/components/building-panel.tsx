import type { Building } from '@house-atlas/shared';
import { useEffect, useRef } from 'react';
import { EnergyLabelBadge } from '@/components/energy-label-badge';
import {
  type BuildingSelection,
  otherAddresses,
} from '@/lib/use-building-selection';

interface BuildingPanelProps {
  selection: BuildingSelection;
  onClose: () => void;
  focusOnOpen?: boolean;
}

function addressSummary({ addresses }: Building): string {
  const [first] = addresses;
  if (first === undefined) return 'Aucune adresse';
  const others = otherAddresses(addresses);
  return others === null ? first.label : `${first.label} (${others})`;
}

function BuildingFacts({ building }: { building: Building }) {
  return (
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
      <dt className="text-muted">Adresse</dt>
      <dd>{addressSummary(building)}</dd>
      <dt className="text-muted">Étiquette énergie</dt>
      <dd>
        <EnergyLabelBadge label={building.energyLabel} />
      </dd>
      <dt className="text-muted">Construction</dt>
      <dd>{building.constructionYear ?? 'Année inconnue'}</dd>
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

/**
 * What the open data says about the building selected on the map or through one of its addresses.
 * With `focusOnOpen`, the panel takes the focus when it opens.
 */
export function BuildingPanel({
  selection,
  onClose,
  focusOnOpen = false,
}: BuildingPanelProps) {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    if (focusOnOpen) panel.current?.focus();
  }, [focusOnOpen]);

  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-label="Bâtiment sélectionné"
      className="absolute bottom-4 left-4 z-10 w-80 rounded-lg border border-border bg-surface-raised p-4 text-sm text-foreground shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">Bâtiment</h2>
        <button type="button" onClick={onClose} className="underline">
          Fermer
        </button>
      </div>
      <SelectionBody selection={selection} />
    </section>
  );
}
