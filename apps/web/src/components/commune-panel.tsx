import type { Commune, CommunePrices, CommuneRents } from '@house-atlas/shared';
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
import { neighbourhoodCountLabel, wholeCommuneOf } from '@/lib/commune';
import type { CommuneSelection } from '@/lib/use-commune-selection';
import type { DataState } from '@/lib/use-neighbourhood-data';

interface CommunePanelProps {
  selection: CommuneSelection;
  prices: DataState<CommunePrices>;
  rents: DataState<CommuneRents>;
  onClose: () => void;
  focusRequest?: number | null;
}

type SheetData = Pick<CommunePanelProps, 'prices' | 'rents'>;

const neighbourhoodsText = (commune: Commune): string =>
  wholeCommuneOf(commune) === null
    ? neighbourhoodCountLabel(commune.neighbourhoods.length)
    : 'Non découpée en quartiers';

function CommuneFacts({
  commune,
  prices,
  rents,
}: SheetData & { commune: Commune }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <PriceFigures prices={prices} />
        <RentFigure rents={rents} aboutCommune />
        <BuildingsFigure buildings={commune.buildings} />
      </div>
      <p>{neighbourhoodsText(commune)}</p>
      <EnergyLabelBar
        energyLabels={commune.energyLabels}
        emptyMessage={neighbourhoodLabelsMessage(commune, 'commune')}
      />
      <div>
        <Link
          href={`/communes/${encodeURIComponent(commune.code)}`}
          className={buttonStyle('primary')}
        >
          Ouvrir la fiche de la commune
        </Link>
      </div>
    </>
  );
}

function SelectionBody({
  selection,
  prices,
  rents,
}: Omit<CommunePanelProps, 'onClose' | 'focusRequest'>) {
  switch (selection.status) {
    case 'loading':
      return (
        <output className="block text-muted">Chargement de la commune…</output>
      );
    case 'not-found':
      return <output className="block">Commune introuvable</output>;
    case 'error':
      return (
        <output className="block">
          Les informations de cette commune sont indisponibles pour le moment.
        </output>
      );
    case 'ready':
      return (
        <CommuneFacts
          commune={selection.commune}
          prices={prices}
          rents={rents}
        />
      );
  }
}

const titleOf = (selection: CommuneSelection): string =>
  selection.status === 'ready'
    ? selection.commune.name
    : (selection.name ?? `Commune ${selection.code}`);

export function CommunePanel({
  selection,
  prices,
  rents,
  onClose,
  focusRequest = null,
}: CommunePanelProps) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focusRequest !== null) panel.current?.focus();
  }, [focusRequest]);
  return (
    <section ref={panel} tabIndex={-1} aria-label="Commune sélectionnée">
      <PanelHeader title={titleOf(selection)} onClose={onClose}>
        {selection.status === 'ready' ? (
          <p className="text-sm text-muted">
            Commune · code Insee {selection.commune.code}
          </p>
        ) : null}
      </PanelHeader>
      <PanelBody>
        <SelectionBody selection={selection} prices={prices} rents={rents} />
      </PanelBody>
    </section>
  );
}
