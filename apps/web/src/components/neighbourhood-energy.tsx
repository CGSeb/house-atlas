import type { Neighbourhood } from '@house-atlas/shared';
import { DistributionChart } from '@/components/distribution-chart';
import { EnergyLabelBar } from '@/components/energy-label-bar';
import { Section } from '@/components/section';
import { periodLabel } from '@/lib/construction-periods';

const NO_DIAGNOSIS =
  'Aucun DPE publié dans ce quartier : sa performance énergétique et l’âge de ses logements sont inconnus.';

function hasNoDiagnosis({
  energyLabels,
  constructionPeriods,
}: Pick<Neighbourhood, 'energyLabels' | 'constructionPeriods'>): boolean {
  return energyLabels.diagnoses === 0 && constructionPeriods.diagnoses === 0;
}

export function neighbourhoodLabelsMessage(
  neighbourhood: Pick<Neighbourhood, 'energyLabels' | 'constructionPeriods'>,
): string {
  return hasNoDiagnosis(neighbourhood)
    ? NO_DIAGNOSIS
    : 'Aucun DPE de ce quartier n’indique d’étiquette énergie.';
}

export function NeighbourhoodEnergy({
  neighbourhood,
}: {
  neighbourhood: Pick<Neighbourhood, 'energyLabels' | 'constructionPeriods'>;
}) {
  const { energyLabels, constructionPeriods } = neighbourhood;
  return (
    <Section id="energie" title="Énergie des logements">
      <div className="text-sm">
        <EnergyLabelBar
          energyLabels={energyLabels}
          emptyMessage={neighbourhoodLabelsMessage(neighbourhood)}
        />
        {hasNoDiagnosis(neighbourhood) ? null : (
          <DistributionChart
            title="Période de construction"
            unit="DPE indiquant l’année"
            total={constructionPeriods.diagnoses}
            rows={constructionPeriods.counts.map((period) => ({
              label: periodLabel(period),
              count: period.count,
            }))}
            emptyMessage="Aucun DPE de ce quartier n’indique l’année de construction."
          />
        )}
        <p className="mt-3 text-xs text-muted">
          Sources : DPE de l’ADEME (diagnostics de performance énergétique des
          logements), RNB (Référentiel national des bâtiments), contours IRIS de
          l’IGN et de l’Insee (quartiers statistiques).
        </p>
      </div>
    </Section>
  );
}
