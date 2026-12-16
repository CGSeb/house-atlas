import type {
  Neighbourhood,
  NeighbourhoodPrices as Prices,
  NeighbourhoodRents as Rents,
} from '@house-atlas/shared';
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/button';
import { DistributionChart } from '@/components/distribution-chart';
import { EnergyLabelBar } from '@/components/energy-label-bar';
import { PanelBody, PanelHeader } from '@/components/map-panel';
import {
  BuildingsFigure,
  PriceFigures,
  RentFigure,
} from '@/components/neighbourhood-figures';
import { NeighbourhoodPrices } from '@/components/neighbourhood-prices';
import { NeighbourhoodRents } from '@/components/neighbourhood-rents';
import { periodLabel } from '@/lib/construction-periods';
import type { DataState } from '@/lib/use-neighbourhood-data';
import type { NeighbourhoodSelection } from '@/lib/use-neighbourhood-selection';

interface NeighbourhoodPanelProps {
  selection: NeighbourhoodSelection;
  prices: DataState<Prices>;
  rents: DataState<Rents>;
  onClose: () => void;
  focusRequest?: number | null;
}

type SheetData = Pick<NeighbourhoodPanelProps, 'prices' | 'rents'>;

const NO_DIAGNOSIS =
  'Aucun DPE publié dans ce quartier : sa performance énergétique et l’âge de ses logements sont inconnus.';

const communeOf = (neighbourhood: Neighbourhood): string =>
  neighbourhood.communeName ?? `Commune ${neighbourhood.communeCode}`;

function hasNoDiagnosis({
  energyLabels,
  constructionPeriods,
}: Neighbourhood): boolean {
  return energyLabels.diagnoses === 0 && constructionPeriods.diagnoses === 0;
}

function NeighbourhoodDetails({
  neighbourhood,
  prices,
  rents,
}: SheetData & { neighbourhood: Neighbourhood }) {
  const { constructionPeriods } = neighbourhood;
  return (
    <div>
      <NeighbourhoodPrices state={prices} />
      <NeighbourhoodRents
        communeName={communeOf(neighbourhood)}
        state={rents}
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
  );
}

function NeighbourhoodFacts({
  neighbourhood,
  prices,
  rents,
}: SheetData & { neighbourhood: Neighbourhood }) {
  const detailsId = useId();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <PriceFigures prices={prices} />
        <RentFigure rents={rents} />
        <BuildingsFigure buildings={neighbourhood.buildings} />
      </div>
      <EnergyLabelBar
        energyLabels={neighbourhood.energyLabels}
        emptyMessage={
          hasNoDiagnosis(neighbourhood)
            ? NO_DIAGNOSIS
            : 'Aucun DPE de ce quartier n’indique d’étiquette énergie.'
        }
      />
      <div>
        <Button
          variant="primary"
          aria-expanded={open}
          aria-controls={open ? detailsId : undefined}
          onClick={() => setOpen(!open)}
        >
          Ouvrir la fiche du quartier
        </Button>
      </div>
      {open ? (
        <div id={detailsId}>
          <NeighbourhoodDetails
            neighbourhood={neighbourhood}
            prices={prices}
            rents={rents}
          />
        </div>
      ) : null}
    </>
  );
}

function SelectionBody({
  selection,
  prices,
  rents,
}: Omit<NeighbourhoodPanelProps, 'onClose' | 'focusRequest'>) {
  switch (selection.status) {
    case 'loading':
      return (
        <output className="block text-muted">Chargement du quartier…</output>
      );
    case 'not-found':
      return <output className="block">Quartier introuvable</output>;
    case 'error':
      return (
        <output className="block">
          Les informations de ce quartier sont indisponibles pour le moment.
        </output>
      );
    case 'ready':
      return (
        <NeighbourhoodFacts
          neighbourhood={selection.neighbourhood}
          prices={prices}
          rents={rents}
        />
      );
  }
}

export function NeighbourhoodPanel({
  selection,
  prices,
  rents,
  onClose,
  focusRequest = null,
}: NeighbourhoodPanelProps) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focusRequest !== null) panel.current?.focus();
  }, [focusRequest]);
  const neighbourhood =
    selection.status === 'ready' ? selection.neighbourhood : null;
  return (
    <section ref={panel} tabIndex={-1} aria-label="Quartier sélectionné">
      <PanelHeader title={neighbourhood?.name ?? 'Quartier'} onClose={onClose}>
        {neighbourhood === null ? null : (
          <p className="text-sm text-muted">
            {communeOf(neighbourhood)} · IRIS {neighbourhood.code}
          </p>
        )}
      </PanelHeader>
      <PanelBody>
        <SelectionBody selection={selection} prices={prices} rents={rents} />
      </PanelBody>
    </section>
  );
}
