import type { Neighbourhood } from '@house-atlas/shared';
import { DistributionChart } from '@/components/distribution-chart';
import { EnergyLabelBar } from '@/components/energy-label-bar';
import { Section } from '@/components/section';
import { type AreaScale, THIS_AREA } from '@/lib/area-scale';
import { periodLabel } from '@/lib/construction-periods';

type Diagnoses = Pick<Neighbourhood, 'energyLabels' | 'constructionPeriods'>;

function hasNoDiagnosis({
  energyLabels,
  constructionPeriods,
}: Diagnoses): boolean {
  return energyLabels.diagnoses === 0 && constructionPeriods.diagnoses === 0;
}

export function neighbourhoodLabelsMessage(
  neighbourhood: Diagnoses,
  scale: AreaScale = 'neighbourhood',
): string {
  const area = THIS_AREA[scale];
  return hasNoDiagnosis(neighbourhood)
    ? `Aucun DPE publié dans ${area} : sa performance énergétique et l’âge de ses logements sont inconnus.`
    : `Aucun DPE de ${area} n’indique d’étiquette énergie.`;
}

export function NeighbourhoodEnergy({
  neighbourhood,
  scale = 'neighbourhood',
}: {
  neighbourhood: Diagnoses;
  scale?: AreaScale;
}) {
  const { energyLabels, constructionPeriods } = neighbourhood;
  return (
    <Section id="energie" title="Énergie des logements">
      <div className="text-sm">
        <EnergyLabelBar
          energyLabels={energyLabels}
          emptyMessage={neighbourhoodLabelsMessage(neighbourhood, scale)}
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
            emptyMessage={`Aucun DPE de ${THIS_AREA[scale]} n’indique l’année de construction.`}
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
