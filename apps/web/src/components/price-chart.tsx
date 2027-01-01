'use client';

import type { NeighbourhoodPrices, PropertyType } from '@house-atlas/shared';
import { type CSSProperties, useEffect, useState } from 'react';
import { formatWholeNumber } from '@/lib/count-format';
import {
  CHART_BOX,
  type ChartSeries,
  type PriceChartModel,
  linePath,
  plotStep,
  priceChartModel,
} from '@/lib/price-chart';

const SERIES_NAMES: Record<PropertyType, string> = {
  house: 'Maisons',
  apartment: 'Appartements',
};

const SERIES_STYLES: Record<
  PropertyType,
  { stroke: string; fill: string; dash: string | undefined }
> = {
  house: { stroke: 'stroke-warning', fill: 'fill-warning', dash: undefined },
  apartment: {
    stroke: 'stroke-foreground',
    fill: 'fill-foreground',
    dash: '6 4',
  },
};

const SWATCHES: Record<PropertyType, string> = {
  house: 'border-warning',
  apartment: 'border-foreground border-dashed',
};

const PLOT_BOTTOM = CHART_BOX.height - CHART_BOX.bottom;

function yearPrice(series: ChartSeries, year: number) {
  return series.points.find((point) => point.year === year)?.price ?? null;
}

function seriesText(series: ChartSeries, year: number): string {
  const price = yearPrice(series, year);
  const name = SERIES_NAMES[series.propertyType];
  return price === null
    ? `${name} : moins de 5 ventes`
    : `${name} : ${formatWholeNumber(price.medianPricePerSqm)} €/m², ${formatWholeNumber(price.sales)} ventes`;
}

function Legend({ series }: { series: ChartSeries[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      {series.map(({ propertyType }) => (
        <li key={propertyType} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`inline-block w-4 border-t-3 ${SWATCHES[propertyType]}`}
          />
          {SERIES_NAMES[propertyType]}
        </li>
      ))}
    </ul>
  );
}

function Axes({ model }: { model: PriceChartModel }) {
  return (
    <g aria-hidden="true" className="fill-muted text-[11px]">
      {model.ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={CHART_BOX.left}
            x2={CHART_BOX.width - CHART_BOX.right}
            y1={model.y(tick)}
            y2={model.y(tick)}
            className="stroke-border"
          />
          <text x={CHART_BOX.left - 6} y={model.y(tick) + 4} textAnchor="end">
            {formatWholeNumber(tick)}
          </text>
        </g>
      ))}
      {model.years.map((year) => (
        <text
          key={year}
          x={model.x(year)}
          y={CHART_BOX.height - 10}
          textAnchor="middle"
        >
          {year}
        </text>
      ))}
    </g>
  );
}

function Lines({
  model,
  active,
}: {
  model: PriceChartModel;
  active: number | null;
}) {
  return (
    <g aria-hidden="true">
      {model.series.map((series) => {
        const style = SERIES_STYLES[series.propertyType];
        return (
          <g key={series.propertyType} data-series={series.propertyType}>
            <path
              d={linePath(series, model)}
              fill="none"
              strokeWidth={2.5}
              strokeDasharray={style.dash}
              className={style.stroke}
            />
            {series.points.map(({ year, price }) =>
              price === null ? null : (
                <circle
                  key={year}
                  cx={model.x(year)}
                  cy={model.y(price.medianPricePerSqm)}
                  r={year === active ? 6 : 4}
                  className={style.fill}
                />
              ),
            )}
          </g>
        );
      })}
    </g>
  );
}

function tooltipPlace(x: number): CSSProperties {
  const share = (x / CHART_BOX.width) * 100;
  return share > 50
    ? { right: `calc(${100 - share}% + 12px)` }
    : { left: `calc(${share}% + 12px)` };
}

function Tooltip({ model, year }: { model: PriceChartModel; year: number }) {
  return (
    <div
      role="tooltip"
      style={tooltipPlace(model.x(year))}
      className="pointer-events-none absolute top-1 min-w-52 rounded-lg border border-border bg-surface-raised px-3 py-2 text-sm shadow-md"
    >
      <p className="font-semibold">{year}</p>
      <ul className="mt-1 space-y-1 tabular-nums">
        {model.series.map((series) => (
          <li key={series.propertyType}>{seriesText(series, year)}</li>
        ))}
      </ul>
    </div>
  );
}

const share = (value: number, total: number): string =>
  `${(value / total) * 100}%`;

function YearZones({
  model,
  onShow,
  onHide,
}: {
  model: PriceChartModel;
  onShow: (year: number) => void;
  onHide: () => void;
}) {
  const step = plotStep(model);
  return (
    <div
      className="absolute inset-x-0"
      style={{
        top: share(CHART_BOX.top, CHART_BOX.height),
        height: share(PLOT_BOTTOM - CHART_BOX.top, CHART_BOX.height),
      }}
    >
      {model.years.map((year) => (
        <button
          key={year}
          type="button"
          aria-label={`${year} : ${model.series.map((series) => seriesText(series, year)).join(' ; ')}`}
          className="absolute inset-y-0 cursor-crosshair rounded-sm focus-visible:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent"
          style={{
            left: share(model.x(year) - step / 2, CHART_BOX.width),
            width: share(step, CHART_BOX.width),
          }}
          onPointerEnter={() => onShow(year)}
          onFocus={() => onShow(year)}
          onClick={() => onShow(year)}
          onBlur={onHide}
        />
      ))}
    </div>
  );
}

function Guide({ model, year }: { model: PriceChartModel; year: number }) {
  return (
    <line
      data-guide={year}
      x1={model.x(year)}
      x2={model.x(year)}
      y1={CHART_BOX.top}
      y2={PLOT_BOTTOM}
      strokeDasharray="3 3"
      className="stroke-muted"
    />
  );
}

function useHideOnEscape(
  shown: boolean,
  setActive: (year: number | null) => void,
): void {
  useEffect(() => {
    if (!shown) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [shown, setActive]);
}

export function PriceChart({ prices }: { prices: NeighbourhoodPrices }) {
  const [active, setActive] = useState<number | null>(null);
  useHideOnEscape(active !== null, setActive);
  const model = priceChartModel(prices);
  if (model === null) {
    return (
      <p className="text-sm text-muted">
        Données insuffisantes : aucune année ne compte 5 ventes.
      </p>
    );
  }
  return (
    <figure className="space-y-2">
      <figcaption className="sr-only">
        Évolution du prix médian au m² par année : une zone par année donne le
        détail.
      </figcaption>
      <Legend series={model.series} />
      <div
        className="relative max-w-2xl"
        onPointerLeave={() => setActive(null)}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${CHART_BOX.width} ${CHART_BOX.height}`}
          className="block h-auto w-full"
        >
          <Axes model={model} />
          <Lines model={model} active={active} />
          {active === null ? null : <Guide model={model} year={active} />}
        </svg>
        <YearZones
          model={model}
          onShow={setActive}
          onHide={() => setActive(null)}
        />
        {active === null ? null : <Tooltip model={model} year={active} />}
      </div>
      <p className="text-xs text-muted">
        Une année sans point compte moins de 5 ventes.
      </p>
    </figure>
  );
}
