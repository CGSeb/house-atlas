import type {
  Dwelling,
  DwellingIris,
  DwellingParcel,
} from '@house-atlas/shared';
import { MISSING } from '@/lib/missing-data';
import { areaLabel, parcelLabel } from '../_lib/format';
import type { BlockSource } from '../_lib/sheet-sources';
import { Facts, SheetBlock } from './sheet-block';

function ParcelItem({ parcel }: { parcel: DwellingParcel }) {
  const area = parcel.area === null ? '' : ` (${areaLabel(parcel.area)})`;
  return (
    <li>
      {parcelLabel(parcel.id)}
      {area} · <span className="text-muted">référence {parcel.id}</span>
    </li>
  );
}

function Parcels({ parcels }: { parcels: DwellingParcel[] }) {
  if (parcels.length === 0) return MISSING.parcel;
  return (
    <ul className="space-y-1">
      {parcels.map((parcel) => (
        <ParcelItem key={parcel.id} parcel={parcel} />
      ))}
    </ul>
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

function irisLabel(iris: DwellingIris | null): string {
  return iris === null
    ? MISSING.neighbourhood
    : `${iris.name}, ${iris.commune} (${iris.code})`;
}

interface ReferencesBlockProps {
  dwelling: Pick<Dwelling, 'address' | 'parcels' | 'iris'>;
  source: BlockSource;
}

export function ReferencesBlock({ dwelling, source }: ReferencesBlockProps) {
  const { address, parcels, iris } = dwelling;
  const kind = iris === null ? null : irisKindLabel(iris);
  return (
    <SheetBlock id="references" title="Références" source={source}>
      <Facts
        facts={[
          ['Identifiant BAN', address.id],
          ['Identifiant RNB', address.rnbId ?? MISSING.building],
          [
            parcels.length > 1
              ? 'Parcelles cadastrales'
              : 'Parcelle cadastrale',
            <Parcels key="parcels" parcels={parcels} />,
          ],
          ['Quartier IRIS', irisLabel(iris)],
        ]}
      />
      <p className="mt-3 text-muted">
        Un IRIS est un quartier défini par l’Insee pour ses statistiques,
        d’environ 2 000 habitants.
      </p>
      {kind === null ? null : <p className="mt-1">{kind}</p>}
    </SheetBlock>
  );
}
