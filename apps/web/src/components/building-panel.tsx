import { EnergyLabelBadge } from '@/components/energy-label-badge';
import type { Building } from '@/lib/building-map';

interface BuildingPanelProps {
  building: Building;
  onClose: () => void;
}

/** What the open data says about the building selected on the map. */
export function BuildingPanel({ building, onClose }: BuildingPanelProps) {
  return (
    <section
      aria-label="Bâtiment sélectionné"
      className="absolute bottom-4 left-4 z-10 w-72 rounded-lg border border-border bg-surface-raised p-4 text-sm text-foreground shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">Bâtiment</h2>
        <button type="button" onClick={onClose} className="underline">
          Fermer
        </button>
      </div>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-muted">Étiquette énergie</dt>
        <dd>
          <EnergyLabelBadge label={building.energy_label} />
        </dd>
        <dt className="text-muted">Construction</dt>
        <dd>{building.construction_year ?? 'Année inconnue'}</dd>
        <dt className="text-muted">Identifiant RNB</dt>
        <dd>{building.rnb_id}</dd>
      </dl>
    </section>
  );
}
