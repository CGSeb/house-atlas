import type { DwellingIris, Neighbourhood } from '@house-atlas/shared';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { EnergyLabelBar } from '@/components/energy-label-bar';
import { KeyFigure } from '@/components/key-figure';
import { neighbourhoodLabelsMessage } from '@/components/neighbourhood-energy';
import { PriceFigures, RentFigure } from '@/components/neighbourhood-figures';
import {
  HEAT_ISLAND_SHEET_LEVELS,
  heatIslandIntensity,
} from '@/lib/heat-island';
import type { DataState } from '@/lib/use-neighbourhood-data';
import type { BlockSource } from '../_lib/sheet-sources';
import type { NeighbourhoodBlockState } from '../_lib/use-neighbourhood-block';
import { SheetBlock } from './sheet-block';

interface NeighbourhoodBlockProps {
  iris: DwellingIris;
  state: NeighbourhoodBlockState;
  source: BlockSource;
}

function Labels({ state }: { state: DataState<Neighbourhood | null> }) {
  switch (state.status) {
    case 'loading':
      return (
        <output className="block text-muted">
          Chargement des étiquettes du quartier…
        </output>
      );
    case 'error':
      return (
        <p>
          Les étiquettes énergie de ce quartier sont indisponibles pour le
          moment.
        </p>
      );
    case 'ready':
      return state.data === null ? null : (
        <EnergyLabelBar
          energyLabels={state.data.energyLabels}
          emptyMessage={neighbourhoodLabelsMessage(state.data)}
        />
      );
  }
}

function HeatIslandFigure({
  state,
}: {
  state: DataState<Neighbourhood | null>;
}) {
  const heatIsland =
    state.status === 'ready' ? (state.data?.heatIsland ?? null) : null;
  return heatIsland === null ? null : (
    <KeyFigure
      label="Îlot de chaleur"
      value={heatIslandIntensity(heatIsland)}
      unit="°C"
      context={HEAT_ISLAND_SHEET_LEVELS[heatIsland.level]}
    />
  );
}

export function NeighbourhoodBlock({
  iris,
  source,
  state,
}: NeighbourhoodBlockProps) {
  const { neighbourhood, prices, rents } = state;
  return (
    <SheetBlock title={`Quartier : ${iris.name}`} source={source}>
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2">
          <PriceFigures prices={prices} />
          <RentFigure rents={rents} propertyType="apartment" communeInLabel />
          <RentFigure rents={rents} propertyType="house" communeInLabel />
          <HeatIslandFigure state={neighbourhood} />
        </div>
        <Labels state={neighbourhood} />
        <p>
          <Link
            href={`/quartiers/${encodeURIComponent(iris.code)}`}
            className={buttonStyle('secondary')}
          >
            Voir la fiche du quartier
          </Link>
        </p>
      </div>
    </SheetBlock>
  );
}
