import type { NeighbourhoodPrices } from '@house-atlas/shared';
import type { Drawing } from '@/components/drawing-legends';
import { NeighbourhoodTerrain } from '@/components/neighbourhood-terrain';
import type { DrawingPoint } from '@/lib/cross-section';
import { FRAME_WIDTH } from '@/lib/cross-section';
import type { LegendItem, LegendPlace } from '@/lib/drawing-legends';
import type { DataState } from '@/lib/use-neighbourhood-data';
import { TERRAIN_FRAME, terrainPoints } from '@/lib/terrain-layout';
import { priceOf } from '@/lib/neighbourhood-summary';
import { legendSize } from '@/lib/drawing-legends';
import { priceLegendText } from '../_lib/neighbourhood-legends';

export const QUARTIER_HEIGHTS = {
  wide: TERRAIN_FRAME.height,
  phone: Math.round(
    (FRAME_WIDTH.phone * TERRAIN_FRAME.height) / TERRAIN_FRAME.width,
  ),
} as const;

const PRICE_PLACES = {
  house: { x: 0.22, y: 16, edge: 'top' },
  apartment: { x: 0.4, y: 16, edge: 'top' },
} satisfies Record<'house' | 'apartment', LegendPlace>;

const SKY = <div className="absolute inset-0 bg-sky" />;

export function quartierDrawing(path: string | null): Drawing {
  return {
    wide: {
      height: QUARTIER_HEIGHTS.wide,
      backdrop: SKY,
      art: (
        <div className="w-1/2">
          <NeighbourhoodTerrain path={path} />
        </div>
      ),
    },
    phone: {
      height: QUARTIER_HEIGHTS.phone,
      backdrop: SKY,
      art: <NeighbourhoodTerrain path={path} />,
    },
  };
}

export type PricePoints = Record<
  'house' | 'apartment',
  { wide: DrawingPoint; phone: DrawingPoint }
>;

function longValues(prices: DataState<NeighbourhoodPrices>): boolean {
  return (
    prices.status === 'error' ||
    (prices.status === 'ready' &&
      (priceOf(prices.data, 'house') === null ||
        priceOf(prices.data, 'apartment') === null))
  );
}

export function priceLegendItems(
  prices: DataState<NeighbourhoodPrices>,
  commune: boolean,
  points: PricePoints,
): LegendItem[] {
  const house = {
    id: 'house',
    ...priceLegendText(prices, 'house', commune),
    place: PRICE_PLACES.house,
    point: points.house.wide,
    phonePoint: points.house.phone,
  };
  const apartment = {
    id: 'apartment',
    ...priceLegendText(prices, 'apartment', commune),
    place: PRICE_PLACES.apartment,
    point: points.apartment.wide,
    phonePoint: points.apartment.phone,
  };
  if (longValues(prices)) {
    apartment.place = {
      ...apartment.place,
      x: house.place.x,
      y: house.place.y + legendSize(house).height + 8,
    };
  }
  return [house, apartment];
}

export function pricePoints(path: string | null): PricePoints {
  const { house, building } = terrainPoints(path);
  const wide = ({ x, y }: DrawingPoint): DrawingPoint => ({
    x: x / 2,
    y: y * TERRAIN_FRAME.height,
  });
  const phone = ({ x, y }: DrawingPoint): DrawingPoint => ({
    x,
    y: y * QUARTIER_HEIGHTS.phone,
  });
  return {
    house: { wide: wide(house), phone: phone(house) },
    apartment: { wide: wide(building), phone: phone(building) },
  };
}
