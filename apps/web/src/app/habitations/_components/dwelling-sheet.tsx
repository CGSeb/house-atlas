import type { Dwelling } from '@house-atlas/shared';
import Link from 'next/link';
import { latestRetrieval, sourceLabel } from '../_lib/format';
import { DiagnosisBlock } from './diagnosis-block';
import {
  AddressBlock,
  BuildingBlock,
  IrisBlock,
  ParcelBlock,
} from './dwelling-blocks';
import { RisksBlock } from './risks-block';
import { NearbyServicesBlock } from './nearby-services-block';
import { SheetPage } from './sheet-page';

const MAP_ZOOM = 18;

const SOURCES = {
  address: { name: 'Base Adresse Nationale', ids: ['ban'] },
  building: { name: 'Référentiel national des bâtiments', ids: ['rnb'] },
  diagnosis: { name: 'DPE – ADEME', ids: ['dpe'] },
  risks: {
    name: 'Géorisques (BRGM, ministère de la Transition écologique)',
    ids: ['clay', 'hazard-zoning', 'gaspar'],
  },
  services: {
    name: 'Base permanente des équipements 2025 (Insee), Annuaire de l’éducation (ministère de l’Éducation nationale), réseau Tisséo (licence ODbL)',
    ids: ['bpe', 'education', 'tisseo'],
  },
  parcel: { name: 'Cadastre (Etalab)', ids: ['parcels'] },
  iris: { name: 'IRIS – Insee', ids: ['iris'] },
} as const;

/** What the open data says about an address and its building, block by block, each with its source. */
export function DwellingSheet({ dwelling }: { dwelling: Dwelling }) {
  const { address, diagnosis, constructionYear, parcels, iris } = dwelling;
  const source = (block: keyof typeof SOURCES) => {
    const { name, ids } = SOURCES[block];
    return sourceLabel(name, latestRetrieval(dwelling.retrievedOn, ids));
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
      <RisksBlock address={address} source={source('risks')} />
      <NearbyServicesBlock addressId={address.id} source={source('services')} />
      <ParcelBlock parcels={parcels} source={source('parcel')} />
      <IrisBlock iris={iris} source={source('iris')} />
    </SheetPage>
  );
}
