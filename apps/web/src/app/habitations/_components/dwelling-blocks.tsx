import type {
  AddressSuggestion,
  Dwelling,
  DwellingDiagnosis,
  DwellingParcel,
} from '@house-atlas/shared';
import { EnergyLabelBadge } from '@/components/energy-label-badge';
import {
  areaLabel,
  buildingTypeLabel,
  dayLabel,
  parcelLabel,
} from '../_lib/format';
import { Facts, SheetBlock } from './sheet-block';

const UNKNOWN = 'Non renseignée';
const UNKNOWN_TYPE = 'Non renseigné';

export function AddressBlock({ address }: { address: AddressSuggestion }) {
  return (
    <SheetBlock
      id="address"
      title="Adresse"
      source="Base Adresse Nationale (BAN)"
    >
      <Facts
        facts={[
          ['Adresse', address.label],
          ['Identifiant BAN', address.id],
        ]}
      />
    </SheetBlock>
  );
}

export function BuildingBlock({ rnbId }: { rnbId: string | null }) {
  return (
    <SheetBlock
      id="building"
      title="Bâtiment"
      source="Référentiel national des bâtiments (RNB)"
    >
      {rnbId === null ? (
        <p>Aucun bâtiment n’est rattaché à cette adresse.</p>
      ) : (
        <Facts facts={[['Identifiant RNB', rnbId]]} />
      )}
    </SheetBlock>
  );
}

function diagnosisFacts(diagnosis: DwellingDiagnosis) {
  const { issuedOn, constructionYear, buildingType, livingArea } = diagnosis;
  return Object.entries({
    'Étiquette énergie': (
      <EnergyLabelBadge label={diagnosis.energyLabel} missing={UNKNOWN} />
    ),
    'Étiquette climat': (
      <EnergyLabelBadge
        label={diagnosis.climateLabel}
        scale="climate"
        missing={UNKNOWN}
      />
    ),
    'Année de construction': constructionYear ?? UNKNOWN,
    'Type de bâtiment':
      buildingType === null ? UNKNOWN_TYPE : buildingTypeLabel(buildingType),
    'Surface habitable': livingArea === null ? UNKNOWN : areaLabel(livingArea),
    'Date du DPE': issuedOn === null ? UNKNOWN : dayLabel(issuedOn),
  });
}

export function DiagnosisBlock({
  diagnosis,
}: {
  diagnosis: DwellingDiagnosis | null;
}) {
  return (
    <SheetBlock
      id="diagnosis"
      title="Diagnostic de performance énergétique (DPE)"
      source="ADEME, base des DPE des logements existants, dernier DPE publié pour l’adresse"
    >
      <p className="mb-2 text-muted">
        Le DPE estime la consommation d’énergie d’un logement (étiquette
        énergie) et ses émissions de gaz à effet de serre (étiquette climat), de
        A, la meilleure, à G.
      </p>
      {diagnosis === null ? (
        <p>
          Aucun DPE publié pour cette adresse : l’année de construction, le type
          de bâtiment, la surface et les étiquettes énergie et climat sont
          inconnus.
        </p>
      ) : (
        <Facts facts={diagnosisFacts(diagnosis)} />
      )}
    </SheetBlock>
  );
}

function ParcelItem({ parcel }: { parcel: DwellingParcel }) {
  const area =
    parcel.area === null
      ? 'surface absente du cadastre'
      : areaLabel(parcel.area);
  return (
    <li>
      {parcelLabel(parcel.id)} ({area}) ·{' '}
      <span className="text-muted">référence {parcel.id}</span>
    </li>
  );
}

export function ParcelBlock({ parcels }: { parcels: DwellingParcel[] }) {
  return (
    <SheetBlock
      id="parcel"
      title={
        parcels.length > 1 ? 'Parcelles cadastrales' : 'Parcelle cadastrale'
      }
      source="Plan cadastral de la DGFiP, diffusé par Etalab"
    >
      {parcels.length === 0 ? (
        <p>Aucune parcelle cadastrale n’est rattachée à cette adresse.</p>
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

export function IrisBlock({ iris }: { iris: Dwelling['iris'] }) {
  return (
    <SheetBlock id="iris" title="Quartier IRIS" source="Insee, contours IRIS">
      <p className="mb-2 text-muted">
        Un IRIS est un quartier défini par l’Insee pour ses statistiques,
        d’environ 2 000 habitants.
      </p>
      {iris === null ? (
        <p>Cette adresse n’est dans aucun quartier IRIS connu.</p>
      ) : (
        <Facts
          facts={[
            ['Quartier', iris.name],
            ['Code IRIS', iris.code],
          ]}
        />
      )}
    </SheetBlock>
  );
}
