'use client';

import { type RefObject, useId, useEffect, useRef, useState } from 'react';
import {
  ENERGY_OPTIONS,
  type EnergyOption,
  type FilterGroup,
  type MapFilters as Filters,
  NO_FILTER,
  PERIOD_OPTIONS,
  isGroupFiltered,
  nextLabels,
  toggleFilter,
} from '@/lib/map-filters';
import type { MapView } from '@/lib/map-view';

interface MapFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  view?: MapView;
  showPrices?: boolean;
  area?: RefObject<HTMLElement | null>;
}

interface GroupProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const GROUPS: FilterGroup[] = ['labels', 'periods'];

const LEGEND_GAP_PX = 8;

const toggleStyle =
  'grid h-7 min-w-7 cursor-pointer place-items-center rounded-md px-1.5 max-panel:min-w-6 max-panel:px-1 text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[pressed=false]:line-through aria-[pressed=false]:opacity-30';

function LabelToggle({
  option,
  filters,
  onChange,
}: GroupProps & { option: EnergyOption }) {
  const short = option.label.length === 1;
  return (
    <button
      type="button"
      aria-pressed={filters.labels.includes(option.value)}
      onClick={() => onChange(nextLabels(filters, option.value))}
      className={`${toggleStyle} ${short ? 'font-extrabold' : 'text-xs font-semibold'} ${option.outlined === true ? 'border border-border' : ''}`}
      style={{ backgroundColor: option.color }}
    >
      {short ? (
        option.label
      ) : (
        <span>
          Sans DPE<span className="sr-only"> publié</span>
        </span>
      )}
    </button>
  );
}

function PeriodGroup({ filters, onChange }: GroupProps) {
  return (
    <fieldset className="mt-3">
      <legend className="font-semibold">Période de construction</legend>
      <p className="text-muted">Année indiquée par le DPE.</p>
      <ul className="mt-1 grid gap-y-1">
        {PERIOD_OPTIONS.map(({ value, label }) => (
          <li key={value}>
            <label className="flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={filters.periods.includes(value)}
                onChange={() =>
                  onChange(toggleFilter(filters, 'periods', value))
                }
                className="size-4 accent-accent"
              />
              <span>{label}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

function FilterDetails({
  id,
  filters,
  onChange,
  view,
}: GroupProps & { id: string; view: MapView }) {
  const hidden = ENERGY_OPTIONS.length - filters.labels.length;
  const filtered = GROUPS.some((group) => isGroupFiltered(filters, group));
  return (
    <div
      id={id}
      className="pointer-events-auto max-h-[60dvh] w-80 max-w-full overflow-y-auto rounded-2xl border border-border bg-surface-raised p-3 text-sm text-foreground shadow-lg"
    >
      <p className="text-muted">
        Étiquette énergie du DPE (diagnostic de performance énergétique), de A
        (économe) à G (énergivore). Les bâtiments sans DPE publié sont en blanc
        cassé.
      </p>
      {view === 'neighbourhoods' && hidden > 0 ? (
        <p className="mt-2 font-semibold">
          {hidden === 1
            ? '1 étiquette énergie masquée.'
            : hidden + ' étiquettes énergie masquées.'}
        </p>
      ) : null}
      <PeriodGroup filters={filters} onChange={onChange} />
      {filtered ? (
        <button
          type="button"
          onClick={() => onChange(NO_FILTER)}
          className="mt-3 cursor-pointer font-semibold underline"
        >
          Tout afficher
        </button>
      ) : null}
      <p className="mt-3 text-muted">Source : DPE publiés par l’ADEME.</p>
      <p className="mt-3 text-muted">
        En vue 3D, chaque bâtiment monte à sa hauteur, d’après la Base de
        données nationale des bâtiments (BDNB). Sans hauteur connue, elle est
        estimée à 3 m par niveau ; sans l’un ni l’autre, le bâtiment reste à
        plat.
      </p>
    </div>
  );
}

function useLegendBottom(
  bar: RefObject<HTMLElement | null>,
  area: RefObject<HTMLElement | null> | undefined,
): void {
  useEffect(() => {
    const element = bar.current;
    const target = area?.current;
    if (!element || !target) return undefined;
    const update = (): void => {
      const bottom =
        element.getBoundingClientRect().bottom -
        target.getBoundingClientRect().top;
      target.style.setProperty(
        '--legend-bottom',
        `${bottom + LEGEND_GAP_PX}px`,
      );
    };
    update();
    window.addEventListener('resize', update);
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(element);
    return () => {
      window.removeEventListener('resize', update);
      observer?.disconnect();
    };
  }, [bar, area]);
}

function EmptyNotice({ filters }: { filters: Filters }) {
  const empty = GROUPS.some((group) => filters[group].length === 0);
  return (
    <output className="pointer-events-auto rounded-full bg-surface-raised px-3 py-1 text-sm text-foreground shadow-lg empty:hidden">
      {empty
        ? 'Aucun bâtiment affiché : choisissez au moins une étiquette et une période.'
        : null}
    </output>
  );
}

function Legend({
  view,
  filters,
  onChange,
  showPrices,
}: GroupProps & { view: MapView; showPrices: boolean }) {
  if (view === 'neighbourhoods')
    return (
      <span className="px-1 text-center">
        {showPrices
          ? 'Prix médian des maisons au m², si disponible.'
          : 'Cliquez sur un quartier pour le découvrir.'}
      </span>
    );
  return (
    <>
      {view === 'houses' ? (
        <span className="px-1">La couleur est l&apos;étiquette énergie.</span>
      ) : null}
      <fieldset className="flex min-w-0 items-center gap-1">
        <legend className="sr-only">Étiquette énergie</legend>
        {view === 'overview' ? (
          <span aria-hidden="true" className="px-1 text-muted max-panel:hidden">
            Étiquette énergie
          </span>
        ) : null}
        {ENERGY_OPTIONS.map((option) => (
          <LabelToggle
            key={option.value}
            option={option}
            filters={filters}
            onChange={onChange}
          />
        ))}
      </fieldset>
    </>
  );
}

export function MapFilters({
  filters,
  onChange,
  view = 'houses',
  showPrices = false,
  area,
}: MapFiltersProps) {
  const detailsId = useId();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  useLegendBottom(bar, area);

  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-5 z-10 flex flex-col-reverse items-center gap-2 max-panel:top-16 max-panel:bottom-auto max-panel:flex-col">
      <div
        ref={bar}
        className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-surface-raised px-2 py-1.5 text-sm text-foreground shadow-lg"
      >
        <Legend
          view={view}
          filters={filters}
          onChange={onChange}
          showPrices={showPrices}
        />
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? detailsId : undefined}
          onClick={() => setOpen(!open)}
          className="h-7 cursor-pointer rounded-md px-2 max-panel:px-1 font-semibold hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-accent"
        >
          Filtres
        </button>
        {view !== 'overview' ? null : (
          <span className="px-1 text-muted">
            Zoomez pour voir les bâtiments
          </span>
        )}
      </div>
      {view === 'neighbourhoods' ? null : <EmptyNotice filters={filters} />}
      {open ? (
        <FilterDetails
          view={view}
          id={detailsId}
          filters={filters}
          onChange={onChange}
        />
      ) : null}
    </div>
  );
}
