import type { DwellingIris, Neighbourhood } from '@house-atlas/shared';
import { DrawingColumns } from '@/components/drawing-columns';
import { DrawingLegends } from '@/components/drawing-legends';
import { EnergyLabelHouses } from '@/components/energy-label-houses';
import { useMediaQuery } from '@/lib/use-media-query';
import type { DataState } from '@/lib/use-neighbourhood-data';
import type { BlockSource } from '../_lib/sheet-sources';
import { labelsView, quartierColumns } from '../_lib/neighbourhood-legends';
import type { NeighbourhoodBlockState } from '../_lib/use-neighbourhood-block';
import {
  priceLegendItems,
  pricePoints,
  QUARTIER_HEIGHTS,
  quartierDrawing,
} from './quartier-drawing';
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
  const points = pricePoints(path);
  const items = priceLegendItems(prices, commune, points);
  return (
    <SheetBlock edgeToEdge title={`Quartier : ${iris.name}`} source={source}>
      <div className="relative">
        <DrawingLegends
          drawing={quartierDrawing(path)}
          items={items}
          openingId="house"
        />
        {wide && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0"
            style={{ height: QUARTIER_HEIGHTS.wide }}
          >
            <div className="mx-auto flex h-full w-full max-w-[1200px] items-end justify-end">
              <div className="w-1/2">
                <Labels state={neighbourhood} commune={commune} />
              </div>
            </div>
          </div>
        )}
      </div>
      {!wide && <Labels state={neighbourhood} commune={commune} />}
      <DrawingColumns columns={quartierColumns(state, iris)} />
    </SheetBlock>
  );
}
