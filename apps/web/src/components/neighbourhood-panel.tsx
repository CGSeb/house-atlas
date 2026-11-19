import type {
  ConstructionPeriodCount,
  Neighbourhood,
} from '@house-atlas/shared';
import { DistributionChart } from '@/components/distribution-chart';
import { energyColor } from '@/lib/energy-labels';
import type { NeighbourhoodSelection } from '@/lib/use-neighbourhood-selection';

interface NeighbourhoodPanelProps {
  selection: NeighbourhoodSelection;
  onClose: () => void;
}

function periodLabel({ from, to }: ConstructionPeriodCount): string {
  if (from === null) return `Avant ${to === null ? '' : to + 1}`;
  if (to === null) return `${from} et après`;
  return `${from} à ${to}`;
}

const formatCount = (count: number): string => count.toLocaleString('fr-FR');

function NeighbourhoodFacts({
  neighbourhood,
}: {
  neighbourhood: Neighbourhood;
}) {
  const { energyLabels, constructionPeriods } = neighbourhood;
  return (
    <>
      <p className="text-muted">
        {neighbourhood.communeName ?? `Commune ${neighbourhood.communeCode}`} ·
        IRIS {neighbourhood.code}
      </p>
      <p className="mt-2">
        <span className="font-semibold">
          {formatCount(neighbourhood.buildings)} bâtiments
        </span>{' '}
        <span className="text-muted">selon le RNB</span>
      </p>
      {energyLabels.diagnoses === 0 && constructionPeriods.diagnoses === 0 ? (
        <p className="mt-3 font-medium">
          Aucun DPE publié dans ce quartier : sa performance énergétique et
          l’âge de ses logements sont inconnus.
        </p>
      ) : (
        <>
          <DistributionChart
            title="Étiquettes DPE"
            unit="DPE"
            total={energyLabels.diagnoses}
            rows={energyLabels.counts.map(({ label, count }) => ({
              label,
              count,
              color: energyColor(label),
            }))}
            emptyMessage="Aucun DPE de ce quartier n’indique d’étiquette énergie."
          />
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
        </>
      )}
      <p className="mt-3 text-xs text-muted">
        Sources : DPE de l’ADEME (diagnostics de performance énergétique des
        logements), RNB (Référentiel national des bâtiments), contours IRIS de
        l’IGN et de l’Insee (quartiers statistiques).
      </p>
    </>
  );
}

function SelectionBody({ selection }: { selection: NeighbourhoodSelection }) {
  switch (selection.status) {
    case 'loading':
      return (
        <output className="mt-2 block text-muted">
          Chargement du quartier…
        </output>
      );
    case 'not-found':
      return (
        <output className="mt-2 block">
          Ce quartier ne fait pas partie du territoire chargé.
        </output>
      );
    case 'error':
      return (
        <output className="mt-2 block">
          Les informations de ce quartier sont indisponibles pour le moment.
        </output>
      );
    case 'ready':
      return <NeighbourhoodFacts neighbourhood={selection.neighbourhood} />;
  }
}

function heading(selection: NeighbourhoodSelection): string {
  return selection.status === 'ready'
    ? selection.neighbourhood.name
    : 'Quartier';
}

/** What the open data says about the neighbourhood (IRIS zone) selected on the map. */
export function NeighbourhoodPanel({
  selection,
  onClose,
}: NeighbourhoodPanelProps) {
  return (
    <section
      aria-label="Quartier sélectionné"
      className="absolute bottom-4 left-4 z-10 max-h-[calc(100%-6rem)] w-80 overflow-y-auto rounded-lg border border-border bg-surface-raised p-4 text-sm text-foreground shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">{heading(selection)}</h2>
        <button type="button" onClick={onClose} className="underline">
          Fermer
        </button>
      </div>
      <SelectionBody selection={selection} />
    </section>
  );
}
