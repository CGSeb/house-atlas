import type { Neighbourhood } from '@house-atlas/shared';
import { EnergyLabelBar } from '@/components/energy-label-bar';
import { Section } from '@/components/section';
import { type AreaScale, THIS_AREA } from '@/lib/area-scale';

export function neighbourhoodLabelsMessage(scale: AreaScale = 'neighbourhood') {
  return `Aucun DPE publié dans ${THIS_AREA[scale]} n’indique d’étiquette énergie.`;
}

export function NeighbourhoodEnergy({
  neighbourhood,
  scale = 'neighbourhood',
}: {
  neighbourhood: Pick<Neighbourhood, 'energyLabels'>;
  scale?: AreaScale;
}) {
  const { energyLabels } = neighbourhood;
  return (
    <Section id="energie" title="Énergie des logements">
      <div className="text-sm">
        <EnergyLabelBar
          energyLabels={energyLabels}
          emptyMessage={neighbourhoodLabelsMessage(scale)}
        />
        <p className="mt-3 text-xs text-muted">
          Sources : DPE de l’ADEME (diagnostics de performance énergétique des
          logements), RNB (Référentiel national des bâtiments), contours IRIS de
          l’IGN et de l’Insee (quartiers statistiques).
        </p>
      </div>
    </Section>
  );
}
