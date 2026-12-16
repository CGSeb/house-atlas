import type {
  Neighbourhood,
  NeighbourhoodPrices as Prices,
  NeighbourhoodRents as Rents,
} from '@house-atlas/shared';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { buttonStyle } from '@/components/button';
import { EnergyLabelBar } from '@/components/energy-label-bar';
import { PanelBody, PanelHeader } from '@/components/map-panel';
import { neighbourhoodLabelsMessage } from '@/components/neighbourhood-energy';
import {
  BuildingsFigure,
  PriceFigures,
  RentFigure,
} from '@/components/neighbourhood-figures';
import { communeOf } from '@/lib/neighbourhood-summary';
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

function NeighbourhoodFacts({
  neighbourhood,
  prices,
  rents,
}: SheetData & { neighbourhood: Neighbourhood }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <PriceFigures prices={prices} />
        <RentFigure rents={rents} />
        <BuildingsFigure buildings={neighbourhood.buildings} />
      </div>
      <EnergyLabelBar
        energyLabels={neighbourhood.energyLabels}
        emptyMessage={neighbourhoodLabelsMessage(neighbourhood)}
      />
      <div>
        <Link
          href={`/quartiers/${encodeURIComponent(neighbourhood.code)}`}
          className={buttonStyle('primary')}
        >
          Ouvrir la fiche du quartier
        </Link>
      </div>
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
