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
      className="absolute bottom-4 left-4 z-10 w-72 rounded-lg bg-white p-4 text-sm text-zinc-900 shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">Bâtiment</h2>
        <button type="button" onClick={onClose} className="underline">
          Fermer
        </button>
      </div>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-zinc-600">Étiquette énergie</dt>
        <dd>{building.energy_label ?? 'Aucun DPE publié'}</dd>
        <dt className="text-zinc-600">Construction</dt>
        <dd>{building.construction_year ?? 'Année inconnue'}</dd>
        <dt className="text-zinc-600">Identifiant RNB</dt>
        <dd>{building.rnb_id}</dd>
      </dl>
    </section>
  );
}
