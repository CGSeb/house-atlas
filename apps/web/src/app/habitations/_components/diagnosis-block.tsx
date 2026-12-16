import type { DwellingDiagnosis } from '@house-atlas/shared';
import { CalendarDays, Clock, House, Ruler } from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import { DpeScale } from '@/components/dpe-scale';
import { FactCard } from '@/components/fact-card';
import { MISSING } from '@/lib/missing-data';
import {
  UNKNOWN_LABEL,
  areaLabel,
  diagnosisTitle,
  dwellingTypeLabel,
  otherDiagnosesLabel,
} from '../_lib/format';
import type { BlockSource } from '../_lib/sheet-sources';
import { SheetBlock } from './sheet-block';

const UNKNOWN_TYPE = 'Type non renseigné';

interface DiagnosisBlockProps {
  diagnosis: DwellingDiagnosis | null;
  constructionYear: number | null;
  source: BlockSource;
}

function Scales({ diagnosis }: { diagnosis: DwellingDiagnosis }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <DpeScale
        scale="energy"
        title="Étiquette énergie"
        label={diagnosis.energyLabel}
        missing={UNKNOWN_LABEL}
        hint="Logement économe en haut, énergivore en bas."
      />
      <DpeScale
        scale="climate"
        title="Étiquette climat"
        label={diagnosis.climateLabel}
        missing={UNKNOWN_LABEL}
        hint="Peu d’émissions en haut, beaucoup en bas."
      />
    </div>
  );
}

function DateDetail({ diagnosis }: { diagnosis: DwellingDiagnosis }) {
  const { scope, othersAtAddress } = diagnosis;
  return (
    <span className="grid gap-1">
      {scope === 'building' ? (
        <span>
          <strong>DPE du bâtiment</strong> : aucun DPE n’est publié pour cette
          adresse, celui-ci a été établi pour une autre adresse du même
          bâtiment.
        </span>
      ) : null}
      {othersAtAddress > 0 ? (
        <span>{otherDiagnosesLabel(othersAtAddress)}</span>
      ) : null}
    </span>
  );
}

function DiagnosisCards({
  diagnosis,
  constructionYear,
}: {
  diagnosis: DwellingDiagnosis;
  constructionYear: number | null;
}) {
  const { buildingType, livingArea } = diagnosis;
  const detail =
    diagnosis.scope === 'building' || diagnosis.othersAtAddress > 0 ? (
      <DateDetail diagnosis={diagnosis} />
    ) : undefined;
  return (
    <CardGroup title="Le diagnostic" tone="energy">
      <FactCard
        icon={CalendarDays}
        tone="energy"
        label="Date du DPE"
        value={diagnosisTitle(diagnosis)}
        detail={detail}
      />
      <FactCard
        icon={House}
        tone="energy"
        label="Type de logement"
        value={
          buildingType === null ? UNKNOWN_TYPE : dwellingTypeLabel(buildingType)
        }
      />
      <FactCard
        icon={Ruler}
        tone="energy"
        label="Surface habitable"
        value={livingArea === null ? MISSING.area : areaLabel(livingArea)}
      />
      <FactCard
        icon={Clock}
        tone="energy"
        label="Année de construction"
        value={constructionYear ?? MISSING.year}
        detail="Indiquée par le DPE"
      />
    </CardGroup>
  );
}

export function DiagnosisBlock({
  diagnosis,
  constructionYear,
  source,
}: DiagnosisBlockProps) {
  return (
    <SheetBlock id="energie" title="Énergie" source={source}>
      <p className="mb-4 text-muted">
        Le DPE estime la consommation d’énergie d’un logement (étiquette
        énergie) et ses émissions de gaz à effet de serre (étiquette climat), de
        A, la meilleure, à G.
      </p>
      {diagnosis === null ? (
        <p className="font-medium">{MISSING.diagnosis}</p>
      ) : (
        <div className="space-y-5">
          <Scales diagnosis={diagnosis} />
          <DiagnosisCards
            diagnosis={diagnosis}
            constructionYear={constructionYear}
          />
        </div>
      )}
    </SheetBlock>
  );
}
