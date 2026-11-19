import { CONSTRUCTION_PERIODS } from '@house-atlas/shared';

interface PeriodBounds {
  from: number | null;
  to: number | null;
}

/** How a construction period reads: `Avant 1949`, `1949 à 1974`, `2013 et après`. */
export function periodLabel({ from, to }: PeriodBounds): string {
  if (from === null) return `Avant ${to === null ? '' : to + 1}`;
  if (to === null) return `${from} et après`;
  return `${from} à ${to}`;
}

/** How a construction period is written in a URL: `avant-1949`, `1949-1974`, `2013-et-apres`. */
function periodSlug({ from, to }: PeriodBounds): string {
  if (from === null) return `avant-${to === null ? '' : to + 1}`;
  if (to === null) return `${from}-et-apres`;
  return `${from}-${to}`;
}

/** The construction periods every feature uses, from the oldest. */
export const PERIODS = CONSTRUCTION_PERIODS.map((period) => ({
  ...period,
  slug: periodSlug(period),
  label: periodLabel(period),
}));
