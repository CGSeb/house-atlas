import type {
  AddressSuggestion,
  DwellingIris,
  DwellingParcel,
} from '@house-atlas/shared';
import { MISSING } from '@/lib/missing-data';
import { areaLabel, parcelLabel } from '../_lib/format';
import { Facts, SheetBlock } from './sheet-block';

interface Sourced {
  source: string;
}

export function AddressBlock({
  address,
  source,
}: Sourced & { address: AddressSuggestion }) {
  return (
    <SheetBlock id="address" title="Adresse" source={source}>
      <Facts
        facts={[
          ['Adresse', address.label],
          ['Identifiant BAN', address.id],
        ]}
      />
    </SheetBlock>
  );
}

export function BuildingBlock({
  rnbId,
  source,
}: Sourced & { rnbId: string | null }) {
  return (
    <SheetBlock id="building" title="Bâtiment" source={source}>
      {rnbId === null ? (
        <p>{MISSING.building}</p>
      ) : (
        <Facts facts={[['Identifiant RNB', rnbId]]} />
      )}
    </SheetBlock>
  );
}

function ParcelItem({ parcel }: { parcel: DwellingParcel }) {
  const area = parcel.area === null ? '' : ` (${areaLabel(parcel.area)})`;
  return (
    <li>
      {parcelLabel(parcel.id)}
      {area} · <span className="text-muted">référence {parcel.id}</span>
    </li>
  );
}

export function ParcelBlock({
  parcels,
  source,
}: Sourced & { parcels: DwellingParcel[] }) {
  return (
    <SheetBlock
      id="parcel"
      title={
        parcels.length > 1 ? 'Parcelles cadastrales' : 'Parcelle cadastrale'
      }
      source={source}
    >
      {parcels.length === 0 ? (
        <p>{MISSING.parcel}</p>
      ) : (
        <ul className="space-y-1">
          {parcels.map((parcel) => (
            <ParcelItem key={parcel.id} parcel={parcel} />
          ))}
        </ul>
      )}
    </SheetBlock>
  );
}

function irisKindLabel({ kind, commune }: DwellingIris): string | null {
  switch (kind) {
    case 'housing':
    case null:
      return null;
    case 'activity':
      return 'Ce quartier est une zone d’activités : il accueille surtout des entreprises et compte peu d’habitants.';
    case 'various':
      return 'Ce quartier est une grande zone peu habitée (parc, bois, zone portuaire…).';
    case 'wholeCommune':
      return `${commune} n’est pas découpée en quartiers IRIS : son quartier est la commune entière.`;
  }
}

function IrisFacts({ iris }: { iris: DwellingIris }) {
  const kind = irisKindLabel(iris);
  return (
    <>
      {kind === null ? null : <p className="mb-2 font-medium">{kind}</p>}
      <Facts
        facts={[
          ['Quartier', iris.name],
          ['Commune', iris.commune],
          ['Code IRIS', iris.code],
        ]}
      />
    </>
  );
}

export function IrisBlock({
  iris,
  source,
}: Sourced & { iris: DwellingIris | null }) {
  return (
    <SheetBlock id="iris" title="Quartier IRIS" source={source}>
      <p className="mb-2 text-muted">
        Un IRIS est un quartier défini par l’Insee pour ses statistiques,
        d’environ 2 000 habitants.
      </p>
      {iris === null ? (
        <p>{MISSING.neighbourhood}</p>
      ) : (
        <IrisFacts iris={iris} />
      )}
    </SheetBlock>
  );
}
