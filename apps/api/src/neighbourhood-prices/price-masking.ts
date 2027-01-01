import {
  MIN_SALES,
  PROPERTY_TYPES,
  type PropertyType,
  type PropertyTypePrices,
} from '@house-atlas/shared';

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

type Sales = Pick<SalesGroup, 'sales' | 'medianPricePerSqm'>;

function published(group: Sales | undefined): Price | null {
  if (group === undefined || group.sales < MIN_SALES) return null;
  return {
    medianPricePerSqm: roundToTen(group.medianPricePerSqm),
    sales: group.sales,
  };
}

export const publishedMedian = (group: Sales | undefined): number | null =>
  published(group)?.medianPricePerSqm ?? null;

const yearsOf = ({ from, to }: Period): number[] =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

function hideTheYearThatGivesAHiddenOneAway(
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
  return {
    propertyType,
    price,
    years: hideTheYearThatGivesAHiddenOneAway(years),
  };
}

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
