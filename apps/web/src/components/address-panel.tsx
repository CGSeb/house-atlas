import type { AddressSuggestion } from '@house-atlas/shared';
import { DwellingLink } from '@/components/dwelling-link';
import { PanelBody, PanelHeader } from '@/components/map-panel';
import { MISSING } from '@/lib/missing-data';

interface AddressPanelProps {
  address: AddressSuggestion;
  onClose: () => void;
}

export function AddressPanel({ address, onClose }: AddressPanelProps) {
  return (
    <section aria-label="Adresse sélectionnée">
      <PanelHeader eyebrow="Adresse" title={address.label} onClose={onClose} />
      <PanelBody>
        <p className="text-muted">{MISSING.building}</p>
        <DwellingLink addressId={address.id} />
      </PanelBody>
    </section>
  );
}
