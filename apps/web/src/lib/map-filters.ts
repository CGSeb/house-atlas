import type { ExpressionSpecification } from 'maplibre-gl';
import { PERIODS } from '@/lib/construction-periods';
import { ENERGY_COLORS } from '@/lib/energy-labels';
import { NO_DPE_BUILDING_COLOR } from '@/lib/map-colors';

interface FilterOption {
  value: string;
  label: string;
}

export interface EnergyOption extends FilterOption {
  color: string;
  outlined?: boolean;
}

const UNKNOWN = 'inconnue';
const NO_LABEL = 'aucun';

export const ENERGY_OPTIONS: readonly EnergyOption[] = [
  ...Object.entries(ENERGY_COLORS).map(([value, color]) => ({
    value,
    label: value,
    color,
  })),
  {
    value: NO_LABEL,
    label: 'Sans DPE publié',
    color: NO_DPE_BUILDING_COLOR,
    outlined: true,
  },
];

export const PERIOD_OPTIONS: readonly FilterOption[] = [
  ...PERIODS.map(({ slug, label }) => ({ value: slug, label })),
  { value: UNKNOWN, label: 'Année inconnue' },
];

/** The values of each group whose buildings the map draws. */
export interface MapFilters {
  labels: readonly string[];
  periods: readonly string[];
}

export type FilterGroup = keyof MapFilters;

const GROUPS: Record<
  FilterGroup,
  { param: string; options: readonly FilterOption[] }
> = {
  labels: { param: 'dpe', options: ENERGY_OPTIONS },
  periods: { param: 'periode', options: PERIOD_OPTIONS },
};

export const FILTER_URL_PARAMS: readonly string[] = Object.values(GROUPS).map(
  ({ param }) => param,
);

const allValues = (group: FilterGroup): string[] =>
  GROUPS[group].options.map(({ value }) => value);

export const NO_FILTER: MapFilters = {
  labels: allValues('labels'),
  periods: allValues('periods'),
};

function readGroup(params: URLSearchParams, group: FilterGroup): string[] {
  const raw = params.get(GROUPS[group].param);
  if (raw === null) return allValues(group);
  const chosen = new Set(raw.split(','));
  return allValues(group).filter((value) => chosen.has(value));
}

/** The filters written in a query string; a group it leaves out shows every building. */
export function readFilters(search: string): MapFilters {
  const params = new URLSearchParams(search);
  return {
    labels: readGroup(params, 'labels'),
    periods: readGroup(params, 'periods'),
  };
}

export function isGroupFiltered(
  filters: MapFilters,
  group: FilterGroup,
): boolean {
  return filters[group].length < GROUPS[group].options.length;
}

/**
 * The query string with these filters, keeping its other parameters. Values
 * stay readable (`dpe=A,B`): they only use letters, digits and dashes.
 */
export function writeFilters(search: string, filters: MapFilters): string {
  const params = new URLSearchParams(search);
  const kept = [...params.entries()]
    .filter(([key]) => key !== GROUPS.labels.param)
    .filter(([key]) => key !== GROUPS.periods.param)
    .map(([key, value]) => new URLSearchParams({ [key]: value }).toString());
  const written = (['labels', 'periods'] as const)
    .filter((group) => isGroupFiltered(filters, group))
    .map((group) => `${GROUPS[group].param}=${filters[group].join(',')}`);
  const query = [...kept, ...written].join('&');
  return query === '' ? '' : `?${query}`;
}

/** Switches one value of a group on or off. */
export function toggleFilter(
  filters: MapFilters,
  group: FilterGroup,
  value: string,
): MapFilters {
  const chosen = new Set(filters[group]);
  if (chosen.has(value)) chosen.delete(value);
  else chosen.add(value);
  return {
    ...filters,
    [group]: allValues(group).filter((option) => chosen.has(option)),
  };
}

export function nextLabels(filters: MapFilters, value: string): MapFilters {
  const values = allValues('labels');
  if (filters.labels.length === values.length)
    return { ...filters, labels: [value] };
  if (filters.labels.length === 1 && filters.labels[0] === value)
    return { ...filters, labels: values };
  return toggleFilter(filters, 'labels', value);
}

function periodOfYear(): ExpressionSpecification {
  const [first, ...later] = PERIODS;
  return [
    'step',
    ['number', ['get', 'construction_year'], 0],
    first?.slug ?? UNKNOWN,
    ...later.flatMap(({ from, slug }) => [from ?? 0, slug]),
  ];
}

/** The MapLibre filter that draws only the buildings these filters keep. */
export function layerFilter(filters: MapFilters): ExpressionSpecification {
  const labels = filters.labels.map((value) =>
    value === NO_LABEL ? '' : value,
  );
  return [
    'all',
    ['in', ['string', ['get', 'energy_label'], ''], ['literal', labels]],
    [
      'in',
      ['case', ['has', 'construction_year'], periodOfYear(), UNKNOWN],
      ['literal', [...filters.periods]],
    ],
  ];
}
