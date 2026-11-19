'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import {
  ENERGY_OPTIONS,
  type EnergyOption,
  type FilterGroup,
  type MapFilters as Filters,
  NO_FILTER,
  PERIOD_OPTIONS,
  isGroupFiltered,
  toggleFilter,
} from '@/lib/map-filters';

interface MapFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  /** Open at first; by default, only on screens at least 40rem wide. */
  defaultOpen?: boolean;
  /** False while the map is zoomed out to the neighbourhoods and draws no building. */
  buildingsShown?: boolean;
}

const WIDE_SCREEN = '(min-width: 40rem)';

function subscribeToWidth(listener: () => void): () => void {
  const query = window.matchMedia(WIDE_SCREEN);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

function useWideScreen(): boolean {
  return useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE_SCREEN).matches,
    () => false,
  );
}

interface ChoiceProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  color?: string;
}

function Choice({ label, checked, onToggle, color }: ChoiceProps) {
  return (
    <label className="flex cursor-pointer items-center gap-1.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="size-4 accent-accent"
      />
      {color === undefined ? null : (
        <span
          aria-hidden="true"
          className="inline-block size-3.5 rounded-sm border border-muted"
          style={{ backgroundColor: color }}
        />
      )}
      <span>{label}</span>
    </label>
  );
}

interface GroupProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

function energyChoice(option: EnergyOption, { filters, onChange }: GroupProps) {
  return (
    <li
      key={option.value}
      className={option.label.length > 1 ? 'col-span-4' : undefined}
    >
      <Choice
        label={option.label}
        color={option.color}
        checked={filters.labels.includes(option.value)}
        onToggle={() => onChange(toggleFilter(filters, 'labels', option.value))}
      />
    </li>
  );
}

function EnergyGroup(props: GroupProps) {
  return (
    <fieldset>
      <legend className="font-semibold">Étiquette énergie (DPE)</legend>
      <p className="text-muted">
        Diagnostic de performance énergétique, de A (économe) à G (énergivore).
        Les bâtiments sans DPE publié sont en gris.
      </p>
      <ul className="mt-1 grid grid-cols-4 gap-x-2 gap-y-1">
        {ENERGY_OPTIONS.map((option) => energyChoice(option, props))}
      </ul>
    </fieldset>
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
            <Choice
              label={label}
              checked={filters.periods.includes(value)}
              onToggle={() => onChange(toggleFilter(filters, 'periods', value))}
            />
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

const GROUPS: FilterGroup[] = ['labels', 'periods'];

function FilterStatus({ filters, onChange }: GroupProps) {
  const filtered = GROUPS.some((group) => isGroupFiltered(filters, group));
  const empty = GROUPS.some((group) => filters[group].length === 0);
  return (
    <>
      <output className="mt-3 block empty:hidden">
        {empty
          ? 'Aucun bâtiment affiché : cochez au moins une étiquette et une période.'
          : null}
      </output>
      {filtered ? (
        <button
          type="button"
          onClick={() => onChange(NO_FILTER)}
          className="mt-3 underline"
        >
          Tout afficher
        </button>
      ) : null}
    </>
  );
}

/** Legend of the building colors, and the filters that choose which buildings the map draws. */
export function MapFilters({
  filters,
  onChange,
  defaultOpen,
  buildingsShown = true,
}: MapFiltersProps) {
  const bodyId = useId();
  const wide = useWideScreen();
  const [chosen, setOpen] = useState<boolean | undefined>(defaultOpen);
  const open = chosen ?? wide;

  return (
    <section
      aria-label="Légende et filtres"
      className="shrink overflow-y-auto rounded-lg border border-border bg-surface-raised text-sm text-foreground shadow-lg"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? bodyId : undefined}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 font-semibold"
      >
        Légende et filtres
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {open ? (
        <div id={bodyId} className="border-t border-border px-3 pt-2 pb-3">
          {buildingsShown ? null : (
            <p className="mb-2 font-medium">
              Zoomez pour voir les bâtiments : en vue quartier, la carte ne les
              dessine pas.
            </p>
          )}
          <EnergyGroup filters={filters} onChange={onChange} />
          <PeriodGroup filters={filters} onChange={onChange} />
          <FilterStatus filters={filters} onChange={onChange} />
          <p className="mt-3 text-muted">Source : DPE publiés par l’ADEME.</p>
        </div>
      ) : null}
    </section>
  );
}
