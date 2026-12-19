import type {
  Dwelling,
  DwellingIris,
  DwellingParcel,
} from '@house-atlas/shared';
import type { ReactNode } from 'react';
import { sparselyInhabitedNote } from '@/lib/iris-kinds';
import { MISSING } from '@/lib/missing-data';
import { SHEET_COLUMN } from '@/lib/sheet-column';
import { areaLabel, parcelLabel } from '../_lib/format';
import type { BlockSource } from '../_lib/sheet-sources';
import { SheetBlock } from './sheet-block';

const REGISTERS = {
  address: 'Base Adresse Nationale',
  building: 'Référentiel national des bâtiments (RNB)',
  parcel: 'Cadastre (Etalab)',
  neighbourhood: 'IRIS, le découpage de l’Insee',
} as const;

function ParcelReference({ parcel: { id, area } }: { parcel: DwellingParcel }) {
  const label = parcelLabel(id);
  return (
    <>
      {label}
      {area === null ? null : `, ${areaLabel(area)}`}
      {label === id ? null : (
        <span className="block text-xs font-normal text-muted">{id}</span>
      )}
    </>
  );
}

function IrisExplanation({ iris }: { iris: DwellingIris }) {
  const { kind, commune } = iris;
  const note =
    kind === 'wholeCommune'
      ? `${commune} n’est pas découpée en quartiers IRIS : son quartier est la commune entière.`
      : sparselyInhabitedNote(kind);
  return (
    <div className={`${SHEET_COLUMN} space-y-1 py-3 text-muted`}>
      <p>
        Un IRIS est un quartier défini par l’Insee pour ses statistiques,
        d’environ 2 000 habitants.
      </p>
      {note === null ? null : <p>{note}</p>}
    </div>
  );
}

function irisLabel(iris: DwellingIris | null): string {
  if (iris === null) return MISSING.neighbourhood;
  const { name, commune, code, kind } = iris;
  return kind === 'wholeCommune'
    ? `${commune}, ${code}`
    : `${name}, ${commune}, ${code}`;
}

function ReferenceRow({
  label,
  reference,
  register,
}: {
  label: string;
  reference: ReactNode;
  register: string;
}) {
  return (
    <tr className="border-b border-border align-top max-[960px]:grid max-[960px]:gap-1 max-[960px]:px-4 max-[960px]:py-4">
      <th
        scope="row"
        className="text-left font-normal min-[960px]:py-4 min-[960px]:pr-4 min-[960px]:font-semibold"
      >
        {label}
      </th>
      <td className="wrap-anywhere font-extrabold min-[960px]:py-4 min-[960px]:pr-6">
        {reference}
      </td>
      <td className="text-muted min-[960px]:py-4 min-[960px]:text-current">
        {register}
      </td>
    </tr>
  );
}

function ParcelRows({ parcels }: { parcels: DwellingParcel[] }) {
  return parcels.length === 0 ? (
    <ReferenceRow
      label="Parcelle"
      reference={MISSING.parcel}
      register={REGISTERS.parcel}
    />
  ) : (
    parcels.map((parcel) => (
      <ReferenceRow
        key={parcel.id}
        label="Parcelle"
        reference={<ParcelReference parcel={parcel} />}
        register={REGISTERS.parcel}
      />
    ))
  );
}

interface ReferencesBlockProps {
  dwelling: Pick<Dwelling, 'address' | 'parcels' | 'iris'>;
  source: BlockSource;
}

export function ReferencesBlock({ dwelling, source }: ReferencesBlockProps) {
  const { address, parcels, iris } = dwelling;
  return (
    <div className="bg-surface-raised pb-4">
      <SheetBlock title="Références" source={source} edgeToEdge>
        <div className={`${SHEET_COLUMN} max-[960px]:px-0 min-[960px]:pt-4`}>
          <table className="w-full table-fixed text-base">
            <thead className="max-[960px]:sr-only">
              <tr className="border-b border-border text-left text-sm text-muted">
                <th scope="col" className="w-[15%] py-3 pr-4 font-semibold">
                  Ce que c’est
                </th>
                <th scope="col" className="w-[37%] py-3 pr-6 font-semibold">
                  Référence
                </th>
                <th scope="col" className="py-3 font-semibold">
                  Registre
                </th>
              </tr>
            </thead>
            <tbody className="max-[960px]:block">
              <ReferenceRow
                label="Adresse"
                reference={address.id}
                register={REGISTERS.address}
              />
              <ReferenceRow
                label="Bâtiment"
                reference={address.rnbId ?? MISSING.building}
                register={REGISTERS.building}
              />
              <ParcelRows parcels={parcels} />
              <ReferenceRow
                label="Quartier"
                reference={irisLabel(iris)}
                register={REGISTERS.neighbourhood}
              />
            </tbody>
          </table>
        </div>
        {iris === null ? null : <IrisExplanation iris={iris} />}
      </SheetBlock>
    </div>
  );
}
