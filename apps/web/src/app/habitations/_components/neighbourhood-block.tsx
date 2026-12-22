import type { DwellingIris, Neighbourhood } from '@house-atlas/shared';
import { DrawingColumns } from '@/components/drawing-columns';
import { DrawingRows } from '@/components/drawing-rows';
import { EnergyLabelHouses } from '@/components/energy-label-houses';
import { SHEET_FRAME } from '@/lib/sheet-column';
import type { DataState } from '@/lib/use-neighbourhood-data';
import type { BlockSource } from '../_lib/sheet-sources';
import {
  labelsView,
  priceRows,
  quartierColumns,
} from '../_lib/neighbourhood-legends';
import type { NeighbourhoodBlockState } from '../_lib/use-neighbourhood-block';
import { SheetBlock } from './sheet-block';

interface NeighbourhoodBlockProps {
  iris: DwellingIris;
  state: NeighbourhoodBlockState;
  source: BlockSource;
}

function Labels({
  state,
  commune,
}: {
  state: DataState<Neighbourhood | null>;
  commune: boolean;
}) {
  const view = labelsView(state, commune);
  if (view.kind === 'message') return <p>{view.text}</p>;
  return (
    <div className="space-y-3">
      <h3 className="text-section-title font-extrabold">{view.title}</h3>
      <p className="text-muted">{view.sentence}</p>
      <EnergyLabelHouses energyLabels={view.energyLabels} />
    </div>
  );
}

export function NeighbourhoodBlock({
  iris,
  state,
  source,
}: NeighbourhoodBlockProps) {
  const commune = iris.kind === 'wholeCommune';
  return (
    <SheetBlock edgeToEdge title={`Quartier : ${iris.name}`} source={source}>
      <div className={`${SHEET_FRAME} py-6 text-center`}>
        <Labels state={state.neighbourhood} commune={commune} />
      </div>
      <div className={SHEET_FRAME}>
        <DrawingRows rows={priceRows(state.prices, commune)} />
      </div>
      <DrawingColumns columns={quartierColumns(state, iris)} />
    </SheetBlock>
  );
}
