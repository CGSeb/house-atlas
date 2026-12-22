import type { NeighbourhoodPrices } from '@house-atlas/shared';
import { LegendList } from '@/components/legend-list';
import { Pastille } from '@/components/drawing-legends.parts';
import { NeighbourhoodTerrain } from '@/components/neighbourhood-terrain';
import { SHEET_FRAME } from '@/lib/sheet-column';
import type { DrawingPoint } from '@/lib/cross-section';
import type { LegendRow } from '@/lib/drawing-legends';
import type { DataState } from '@/lib/use-neighbourhood-data';
import { terrainPoints } from '@/lib/terrain-layout';
import { priceLegendText } from '../_lib/neighbourhood-legends';

export type PriceLegendRow = LegendRow & { id: 'house' | 'apartment' };

const PASTILLE_RADIUS = 14;

function clamp(fraction: number): string {
  return `clamp(${PASTILLE_RADIUS}px, ${fraction * 100}%, calc(100% - ${PASTILLE_RADIUS}px))`;
}

export function priceLegendRows(
  prices: DataState<NeighbourhoodPrices>,
  commune: boolean,
): PriceLegendRow[] {
  return (['house', 'apartment'] as const).map((type, index) => ({
    id: type,
    ...priceLegendText(prices, type, commune),
    number: index + 1,
  }));
}

export function pricePoints(
  path: string | null,
): Record<'house' | 'apartment', DrawingPoint> {
  const { house, building } = terrainPoints(path);
  return { house, apartment: building };
}

interface QuartierDrawingProps {
  path: string | null;
  rows: readonly PriceLegendRow[];
  selected: string | undefined;
  onChoose: (id: string) => void;
  announcement: string;
}

export function QuartierDrawing({
  path,
  rows,
  selected,
  onChoose,
  announcement,
}: QuartierDrawingProps) {
  const points = pricePoints(path);
  return (
    <>
      <div className="relative bg-sky">
        <NeighbourhoodTerrain path={path} />
        <div aria-hidden className="absolute inset-0">
          {rows.map((row) => (
            <Pastille
              key={row.id}
              number={row.number ?? 0}
              position={{
                left: clamp(points[row.id].x),
                top: clamp(points[row.id].y),
              }}
              pressed={row.id === selected}
              onPress={() => onChoose(row.id)}
            />
          ))}
        </div>
      </div>
      <div className={SHEET_FRAME}>
        <LegendList rows={rows} selected={selected} onChoose={onChoose} />
      </div>
      <output className="sr-only">{announcement}</output>
    </>
  );
}
