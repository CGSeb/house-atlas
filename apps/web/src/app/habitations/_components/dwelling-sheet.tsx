import type { Dwelling } from '@house-atlas/shared';
import Link from 'next/link';
import { sourceLabel } from '../_lib/format';
import { DiagnosisBlock } from './diagnosis-block';
import {
  AddressBlock,
  BuildingBlock,
  IrisBlock,
  ParcelBlock,
} from './dwelling-blocks';
import { SheetPage } from './sheet-page';

const MAP_ZOOM = 18;

const SOURCES = {
  address: { name: 'Base Adresse Nationale', id: 'ban' },
  building: { name: 'Référentiel national des bâtiments', id: 'rnb' },
  diagnosis: { name: 'DPE – ADEME', id: 'dpe' },
  parcel: { name: 'Cadastre (Etalab)', id: 'parcels' },
  iris: { name: 'IRIS – Insee', id: 'iris' },
} as const;

/** What the open data says about an address and its building, block by block, each with its source. */
export function DwellingSheet({ dwelling }: { dwelling: Dwelling }) {
  const { address, diagnosis, constructionYear, parcels, iris } = dwelling;
  const source = (block: keyof typeof SOURCES) => {
    const { name, id } = SOURCES[block];
    return sourceLabel(name, dwelling.retrievedOn[id] ?? null);
  };
  return (
    <SheetPage title={address.label}>
      <p className="text-sm">
        <Link
          href={`/#${MAP_ZOOM}/${address.latitude}/${address.longitude}`}
          className="text-accent underline"
        >
          Voir sur la carte
        </Link>
      </p>
      <AddressBlock address={address} source={source('address')} />
      <BuildingBlock rnbId={address.rnbId} source={source('building')} />
      <DiagnosisBlock
        diagnosis={diagnosis}
        constructionYear={constructionYear}
        source={source('diagnosis')}
      />
      <ParcelBlock parcels={parcels} source={source('parcel')} />
      <IrisBlock iris={iris} source={source('iris')} />
    </SheetPage>
  );
}
