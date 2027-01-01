import {
  type NeighbourhoodPrices,
  PROPERTY_TYPES,
  type PropertyType,
  type PropertyTypePrices,
} from '@house-atlas/shared';

export const CHART_BOX = {
  width: 640,
  height: 220,
  left: 56,
  right: 16,
  top: 16,
  bottom: 32,
} as const;

const TICK = 500;

type YearPrice = PropertyTypePrices['years'][number]['price'];

interface ChartPoint {
  year: number;
  price: YearPrice;
}

export interface ChartSeries {
  propertyType: PropertyType;
  points: ChartPoint[];
}

export interface PriceChartModel {
  years: number[];
  series: ChartSeries[];
  ticks: number[];
  x: (year: number) => number;
  y: (value: number) => number;
}

const PLOT_WIDTH = CHART_BOX.width - CHART_BOX.left - CHART_BOX.right;
const PLOT_HEIGHT = CHART_BOX.height - CHART_BOX.top - CHART_BOX.bottom;

function seriesOf(
  prices: NeighbourhoodPrices,
  propertyType: PropertyType,
  years: number[],
): ChartSeries {
  const type = prices.propertyTypes.find(
    (candidate) => candidate.propertyType === propertyType,
  );
  return {
    propertyType,
    points: years.map((year) => ({
      year,
      price: type?.years.find((entry) => entry.year === year)?.price ?? null,
    })),
  };
}

const valuesOf = (series: ChartSeries[]): number[] =>
  series.flatMap(({ points }) =>
    points.flatMap(({ price }) =>
      price === null ? [] : [price.medianPricePerSqm],
    ),
  );

function ticksBetween(low: number, high: number): number[] {
  const ticks: number[] = [];
  for (let value = low; value <= high; value += TICK) ticks.push(value);
  return ticks;
}

export function priceChartModel(
  prices: NeighbourhoodPrices,
): PriceChartModel | null {
  const { period } = prices;
  if (period === null || period.to < period.from) return null;
  const years = Array.from(
    { length: period.to - period.from + 1 },
    (_, index) => period.from + index,
  );
  const series = PROPERTY_TYPES.map((type) => seriesOf(prices, type, years));
  const values = valuesOf(series);
  if (values.length === 0) return null;
  const low = Math.floor(Math.min(...values) / TICK) * TICK;
  const high = Math.max(
    Math.ceil(Math.max(...values) / TICK) * TICK,
    low + TICK,
  );
  const span = Math.max(years.length - 1, 1);
  return {
    years,
    series,
    ticks: ticksBetween(low, high),
    x: (year) =>
      CHART_BOX.left +
      (years.length === 1
        ? PLOT_WIDTH / 2
        : ((year - period.from) / span) * PLOT_WIDTH),
    y: (value) =>
      CHART_BOX.top + (1 - (value - low) / (high - low)) * PLOT_HEIGHT,
  };
}

export function linePath(
  { points }: ChartSeries,
  { x, y }: Pick<PriceChartModel, 'x' | 'y'>,
): string {
  return points
    .map(({ year, price }, index) => {
      if (price === null) return '';
      const command = (points[index - 1]?.price ?? null) === null ? 'M' : 'L';
      return `${command}${x(year)},${y(price.medianPricePerSqm)}`;
    })
    .filter((step) => step !== '')
    .join(' ');
}

export const plotStep = (model: Pick<PriceChartModel, 'years'>): number =>
  PLOT_WIDTH / Math.max(model.years.length - 1, 1);
