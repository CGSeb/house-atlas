import {
  MIN_SALES,
  PROPERTY_TYPES,
  type PropertyType,
  type PropertyTypePrices,
} from '@house-atlas/shared';

/** Sales of one dwelling type, over the whole period (`year` null) or over one year. */
export interface SalesGroup {
  propertyType: PropertyType;
  year: number | null;
  sales: number;
  medianPricePerSqm: number;
}

interface Period {
  from: number;
  to: number;
}

type Price = NonNullable<PropertyTypePrices['price']>;

const roundToTen = (value: number): number => Math.round(value / 10) * 10;

function published(group: SalesGroup | undefined): Price | null {
  if (group === undefined || group.sales < MIN_SALES) return null;
  return {
    medianPricePerSqm: roundToTen(group.medianPricePerSqm),
    sales: group.sales,
  };
}

const yearsOf = ({ from, to }: Period): number[] =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

/**
 * When a single year is hidden, the total and the other years would give its
 * number of sales away: the shown year with the fewest sales, the oldest on a
 * tie, is hidden with it.
 */
function withComplementaryYear(
  years: PropertyTypePrices['years'],
): PropertyTypePrices['years'] {
  if (years.filter(({ price }) => price === null).length !== 1) return years;
  const fewest = years.reduce<PropertyTypePrices['years'][number] | null>(
    (chosen, year) =>
      year.price !== null &&
      (chosen?.price == null || year.price.sales < chosen.price.sales)
        ? year
        : chosen,
    null,
  );
  return years.map((year) =>
    year === fewest ? { year: year.year, price: null } : year,
  );
}

function typePrices(
  propertyType: PropertyType,
  groups: SalesGroup[],
  period: Period,
): PropertyTypePrices {
  const ofType = groups.filter((group) => group.propertyType === propertyType);
  const price = published(ofType.find(({ year }) => year === null));
  if (price === null) return { propertyType, price, years: [] };
  const years = yearsOf(period).map((year) => ({
    year,
    price: published(ofType.find((group) => group.year === year)),
  }));
  return { propertyType, price, years: withComplementaryYear(years) };
}

/** The prices that may be published: no figure resting on fewer than MIN_SALES sales, nor one that the others give away. */
export function publishedPrices(
  groups: SalesGroup[],
  period: Period | null,
): PropertyTypePrices[] {
  return PROPERTY_TYPES.map((propertyType) =>
    period === null
      ? { propertyType, price: null, years: [] }
      : typePrices(propertyType, groups, period),
  );
}
