import type {
  Neighbourhood,
  NeighbourhoodPrices as Prices,
  NeighbourhoodRents as Rents,
} from '@house-atlas/shared';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { buttonStyle } from '@/components/button';
import { EnergyLabelBar } from '@/components/energy-label-bar';
import {
  PanelBody,
  PanelFacts,
  PanelHeader,
  PanelHeadline,
  PanelSource,
} from '@/components/map-panel';
import { neighbourhoodLabelsMessage } from '@/components/neighbourhood-energy';
import { formatWholeNumber } from '@/lib/count-format';
import {
  apartmentRentFact,
  housePriceText,
  pricesSource,
} from '@/lib/neighbourhood-panel-text';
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

function HousePrice({ prices }: { prices: DataState<Prices> }) {
  const { headline, text } = housePriceText(prices);
  return (
    <div className="grid gap-2">
      <PanelHeadline>{headline}</PanelHeadline>
      {text === null ? null : <p className="text-base">{text}</p>}
    </div>
  );
}

function NeighbourhoodFacts({
  neighbourhood,
  prices,
  rents,
}: SheetData & { neighbourhood: Neighbourhood }) {
  return (
    <>
      <HousePrice prices={prices} />
      <PanelFacts
        facts={[
          apartmentRentFact(rents),
          ['Bâtiments', formatWholeNumber(neighbourhood.buildings)],
        ]}
      />
      <EnergyLabelBar
        energyLabels={neighbourhood.energyLabels}
        emptyMessage={neighbourhoodLabelsMessage(neighbourhood)}
      />
      <PanelSource>{pricesSource(prices)}</PanelSource>
      <Link
        href={`/quartiers/${encodeURIComponent(neighbourhood.code)}`}
        className={`${buttonStyle('primary')} w-full justify-center`}
      >
        Ouvrir la fiche du quartier
      </Link>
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
      <PanelHeader
        eyebrow="Le quartier"
        eyebrowTone="accent"
        title={neighbourhood?.name ?? 'Quartier'}
        onClose={onClose}
      >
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
