import type { DwellingCollective } from '@house-atlas/shared';
import { Building2, CalendarDays, Clock, Ruler, Users } from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import { DpeScale } from '@/components/dpe-scale';
import { FactCard } from '@/components/fact-card';
import { MISSING } from '@/lib/missing-data';
import {
  apartmentsCardValue,
  buildingDiagnosisTitle,
  scaleNotes,
} from '../_lib/collective-format';
import { UNKNOWN_LABEL, areaLabel, diagnosisTitle } from '../_lib/format';

type LatestApartmentDiagnosis = NonNullable<
  DwellingCollective['latestApartmentDiagnosis']
>;

export function BuildingScopeNote() {
  return (
    <span>
      <strong className="font-semibold">DPE du bâtiment</strong> : aucun DPE
      n’est publié pour cette adresse, celui-ci a été établi pour une autre
      adresse du même bâtiment.
    </span>
  );
}

function CollectiveScales({ collective }: { collective: DwellingCollective }) {
  const { buildingDiagnosis, apartmentLabels } = collective;
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <DpeScale
        scale="energy"
        title="Étiquette énergie"
        label={buildingDiagnosis?.energyLabel ?? null}
        missing={UNKNOWN_LABEL}
        hint="Logement économe en haut, énergivore en bas."
        notes={scaleNotes(apartmentLabels.energy, 'Étiquette énergie')}
        marker="cet immeuble"
      />
      <DpeScale
        scale="climate"
        title="Étiquette climat"
        label={buildingDiagnosis?.climateLabel ?? null}
        missing={UNKNOWN_LABEL}
        hint="Peu d’émissions en haut, beaucoup en bas."
        notes={scaleNotes(apartmentLabels.climate, 'Étiquette climat')}
        marker="cet immeuble"
      />
    </div>
  );
}

function BuildingCards({ collective }: { collective: DwellingCollective }) {
  const { buildingDiagnosis, apartmentLabels } = collective;
  return (
    <CardGroup title="L’immeuble" tone="energy">
      {buildingDiagnosis === null ? null : (
        <FactCard
          icon={Building2}
          tone="energy"
          label="Tout l’immeuble"
          value={buildingDiagnosisTitle(buildingDiagnosis.issuedOn)}
        />
      )}
      {apartmentLabels.total === 0 ? null : (
        <FactCard
          icon={Users}
          tone="energy"
          label="Appartements diagnostiqués"
          value={apartmentsCardValue(collective)}
        />
      )}
    </CardGroup>
  );
}

function LatestApartmentCards({
  latest,
  constructionYear,
}: {
  latest: LatestApartmentDiagnosis;
  constructionYear: number | null;
}) {
  return (
    <CardGroup title="Dernier DPE d’appartement" tone="energy">
      <FactCard
        icon={CalendarDays}
        tone="energy"
        label="Date du DPE"
        value={diagnosisTitle(latest)}
        detail={latest.scope === 'building' ? <BuildingScopeNote /> : undefined}
      />
      <FactCard
        icon={Ruler}
        tone="energy"
        label="Surface habitable"
        value={
          latest.livingArea === null
            ? MISSING.area
            : areaLabel(latest.livingArea)
        }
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

export function CollectiveDiagnosis({
  collective,
  constructionYear,
}: {
  collective: DwellingCollective;
  constructionYear: number | null;
}) {
  const latest = collective.latestApartmentDiagnosis;
  return (
    <div className="space-y-5">
      <CollectiveScales collective={collective} />
      <BuildingCards collective={collective} />
      {latest === null ? null : (
        <LatestApartmentCards
          latest={latest}
          constructionYear={constructionYear}
        />
      )}
    </div>
  );
}
