import type { Dwelling } from '@house-atlas/shared';
import Link from 'next/link';
import { latestRetrieval, sourceLabel } from '../_lib/format';
import { DiagnosisBlock } from './diagnosis-block';
import { AddressBlock, IrisBlock, ParcelBlock } from './dwelling-blocks';
import { BuildingBlock } from './building-block';
import { CondominiumBlock } from './condominium-block';
import { RisksBlock } from './risks-block';
import { NearbyServicesBlock } from './nearby-services-block';
import { SheetPage } from './sheet-page';

const MAP_ZOOM = 18;

const SOURCES = {
  address: { name: 'Base Adresse Nationale', ids: ['ban'] },
  building: {
    name: 'Référentiel national des bâtiments ; BDNB (CSTB), à partir des fichiers fonciers (DGFiP) et de la BD TOPO (IGN)',
    ids: ['rnb', 'bdnb'],
  },
  condominium: {
    name: 'Registre national d’immatriculation des copropriétés (Anah), fichier du 3e trimestre 2025',
    ids: ['rnic'],
  },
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
          href={`/carte#${MAP_ZOOM}/${address.latitude}/${address.longitude}`}
          className="text-accent underline"
        >
          Voir sur la carte
        </Link>
      </p>
      <AddressBlock address={address} source={source('address')} />
      <BuildingBlock
        rnbId={address.rnbId}
        details={dwelling.buildingDetails}
        source={source('building')}
      />
      <CondominiumBlock
        rnbId={address.rnbId}
        condominium={dwelling.condominium}
        source={source('condominium')}
      />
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
