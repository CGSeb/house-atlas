import type { Dwelling } from '@house-atlas/shared';
import Link from 'next/link';
import {
  AddressBlock,
  BuildingBlock,
  DiagnosisBlock,
  IrisBlock,
  ParcelBlock,
} from './dwelling-blocks';
import { SheetPage } from './sheet-page';

const MAP_ZOOM = 18;

/** What the open data says about an address and its building, block by block, each with its source. */
export function DwellingSheet({ dwelling }: { dwelling: Dwelling }) {
  const { address, diagnosis, parcels, iris } = dwelling;
  return (
    <SheetPage title={address.label}>
      <p className="text-sm">
        <Link
          href={`/#${MAP_ZOOM}/${address.latitude}/${address.longitude}`}
          className="text-accent underline"
        >
          Voir l’adresse sur la carte
        </Link>
      </p>
      <AddressBlock address={address} />
      <BuildingBlock rnbId={address.rnbId} />
      <DiagnosisBlock diagnosis={diagnosis} />
      <ParcelBlock parcels={parcels} />
      <IrisBlock iris={iris} />
    </SheetPage>
  );
}
