import type { DwellingDiagnosis } from '@house-atlas/shared';
import { EnergyLabelBadge } from '@/components/energy-label-badge';
import {
  areaLabel,
  dwellingTypeLabel,
  otherDiagnosesLabel,
} from '../_lib/format';
import { dayLabel } from '@/lib/day-label';
import { MISSING } from '@/lib/missing-data';
import { Facts, SheetBlock } from './sheet-block';

const UNKNOWN_LABEL = 'Étiquette non renseignée';
const UNKNOWN_TYPE = 'Type non renseigné';

interface DiagnosisBlockProps {
  diagnosis: DwellingDiagnosis | null;
  constructionYear: number | null;
  source: string;
}

function diagnosisFacts(
  diagnosis: DwellingDiagnosis,
  constructionYear: number | null,
) {
  const { buildingType, livingArea } = diagnosis;
  return Object.entries({
    'Étiquette énergie': (
      <EnergyLabelBadge label={diagnosis.energyLabel} missing={UNKNOWN_LABEL} />
    ),
    'Étiquette climat': (
      <EnergyLabelBadge
        label={diagnosis.climateLabel}
        scale="climate"
        missing={UNKNOWN_LABEL}
      />
    ),
    'Type de logement':
      buildingType === null ? UNKNOWN_TYPE : dwellingTypeLabel(buildingType),
    'Surface habitable':
      livingArea === null ? MISSING.area : areaLabel(livingArea),
    'Année de construction (DPE)': constructionYear ?? MISSING.year,
  });
}

function diagnosisTitle({ issuedOn, isNew }: DwellingDiagnosis): string {
  const name = isNew ? 'DPE de logement neuf' : 'DPE';
  return issuedOn === null
    ? `${name} non daté`
    : `${name} du ${dayLabel(issuedOn)}`;
}

function DiagnosisHeading({ diagnosis }: { diagnosis: DwellingDiagnosis }) {
  const { scope, othersAtAddress } = diagnosis;
  return (
    <div className="mb-2 space-y-1">
      <p className="font-medium">{diagnosisTitle(diagnosis)}</p>
      {scope === 'building' ? (
        <p>
          <strong>DPE du bâtiment</strong> : aucun DPE n’est publié pour cette
          adresse, celui-ci a été établi pour une autre adresse du même
          bâtiment.
        </p>
      ) : null}
      {othersAtAddress > 0 ? (
        <p>{otherDiagnosesLabel(othersAtAddress)}</p>
      ) : null}
    </div>
  );
}

/** The diagnosis shown for an address, and whether it comes from the address or its building. */
export function DiagnosisBlock({
  diagnosis,
  constructionYear,
  source,
}: DiagnosisBlockProps) {
  return (
    <SheetBlock
      id="diagnosis"
      title="Diagnostic de performance énergétique (DPE)"
      source={source}
    >
      <p className="mb-2 text-muted">
        Le DPE estime la consommation d’énergie d’un logement (étiquette
        énergie) et ses émissions de gaz à effet de serre (étiquette climat), de
        A, la meilleure, à G.
      </p>
      {diagnosis === null ? (
        <>
          <p className="mb-2 font-medium">{MISSING.diagnosis}</p>
          <Facts facts={[['Année de construction (DPE)', MISSING.year]]} />
        </>
      ) : (
        <>
          <DiagnosisHeading diagnosis={diagnosis} />
          <Facts facts={diagnosisFacts(diagnosis, constructionYear)} />
        </>
      )}
    </SheetBlock>
  );
}
