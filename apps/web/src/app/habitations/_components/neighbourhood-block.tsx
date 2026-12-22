import type { DwellingIris, Neighbourhood } from '@house-atlas/shared';
import { DrawingColumns } from '@/components/drawing-columns';
import { EnergyLabelHouses } from '@/components/energy-label-houses';
import { SHEET_FRAME } from '@/lib/sheet-column';
import { useLegendChoice } from '@/lib/use-legend-choice';
import { useMediaQuery } from '@/lib/use-media-query';
import type { DataState } from '@/lib/use-neighbourhood-data';
import type { BlockSource } from '../_lib/sheet-sources';
import { labelsView, quartierColumns } from '../_lib/neighbourhood-legends';
import type { NeighbourhoodBlockState } from '../_lib/use-neighbourhood-block';
import { priceLegendRows, QuartierDrawing } from './quartier-drawing';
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
  const { neighbourhood, prices, outline } = state;
  const path = outline.status === 'ready' ? outline.data : null;
  const commune = iris.kind === 'wholeCommune';
  const wide = useMediaQuery('(min-width: 960px)');
  const rows = priceLegendRows(prices, commune);
  const { selected, choose, announcement } = useLegendChoice(rows, 'house');
  const drawing = (
    <QuartierDrawing
      path={path}
      rows={rows}
      selected={selected}
      onChoose={choose}
      announcement={announcement}
      legendFrame={wide ? '' : SHEET_FRAME}
    />
  );
  return (
    <SheetBlock edgeToEdge title={`Quartier : ${iris.name}`} source={source}>
      {wide ? (
        <div
          className={`${SHEET_FRAME} grid grid-cols-2 items-start gap-6 py-6`}
        >
          <div className="min-w-0">{drawing}</div>
          <div className="min-w-0">
            <Labels state={neighbourhood} commune={commune} />
          </div>
        </div>
      ) : (
        <>
          {drawing}
          <Labels state={neighbourhood} commune={commune} />
        </>
      )}
      <DrawingColumns columns={quartierColumns(state, iris)} />
    </SheetBlock>
  );
}
