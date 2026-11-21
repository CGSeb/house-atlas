import type { AddressSuggestion } from '@house-atlas/shared';
import { DwellingLink } from '@/components/dwelling-link';
import { MISSING } from '@/lib/missing-data';
import { Button } from '@/components/button';

interface AddressPanelProps {
  address: AddressSuggestion;
  onClose: () => void;
}

/** An address chosen in the search that belongs to no building: the way to its sheet. */
export function AddressPanel({ address, onClose }: AddressPanelProps) {
  return (
    <section
      aria-label="Adresse sélectionnée"
      className="absolute bottom-4 left-4 z-10 w-80 rounded-lg border border-border bg-surface-raised p-4 text-sm text-foreground shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">Adresse</h2>
        <Button variant="quiet" onClick={onClose} className="-mt-2 -mr-2">
          Fermer
        </Button>
      </div>
      <p className="mt-2">{address.label}</p>
      <p className="mt-1 text-muted">{MISSING.building}</p>
      <DwellingLink addressId={address.id} />
    </section>
  );
}
