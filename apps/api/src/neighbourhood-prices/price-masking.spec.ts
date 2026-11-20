import { type SalesGroup, publishedPrices } from './price-masking.js';

const period = { from: 2021, to: 2025 };

const houses = (
  total: number,
  years: Record<number, number>,
  median = 3000,
): SalesGroup[] => [
  {
    propertyType: 'house',
    year: null,
    sales: total,
    medianPricePerSqm: median,
  },
  ...Object.entries(years).map(([year, sales]) => ({
    propertyType: 'house' as const,
    year: Number(year),
    sales,
    medianPricePerSqm: median,
  })),
];

const shownYears = (groups: SalesGroup[]) =>
  publishedPrices(groups, period)[0]?.years.map(({ year, price }) => [
    year,
    price?.sales ?? null,
  ]);

describe('publishedPrices', () => {
  it('rounds the median to ten euros', () => {
    const [house] = publishedPrices(houses(30, {}, 3614.9), period);

    expect(house?.price).toEqual({ medianPricePerSqm: 3610, sales: 30 });
  });

  it('gives no price nor years to a type of fewer than 5 sales', () => {
    expect(publishedPrices(houses(4, { 2021: 4 }), period)).toEqual([
      { propertyType: 'house', price: null, years: [] },
      { propertyType: 'apartment', price: null, years: [] },
    ]);
  });

  it('lists every year of the period, oldest first, a year without sales included', () => {
    expect(
      shownYears(houses(40, { 2021: 10, 2022: 10, 2023: 10, 2025: 10 })),
    ).toEqual([
      [2021, null],
      [2022, 10],
      [2023, 10],
      [2024, null],
      [2025, 10],
    ]);
  });

  it('hides the year of fewest sales along with a single hidden one', () => {
    expect(
      shownYears(houses(40, { 2021: 9, 2022: 7, 2023: 3, 2024: 8, 2025: 13 })),
    ).toEqual([
      [2021, 9],
      [2022, null],
      [2023, null],
      [2024, 8],
      [2025, 13],
    ]);
  });

  it('hides the oldest year on a tie', () => {
    expect(
      shownYears(houses(31, { 2021: 8, 2022: 6, 2023: 6, 2024: 2, 2025: 9 })),
    ).toEqual([
      [2021, 8],
      [2022, null],
      [2023, 6],
      [2024, null],
      [2025, 9],
    ]);
  });

  it('hides no other year when two are already hidden', () => {
    expect(
      shownYears(houses(30, { 2021: 4, 2022: 3, 2023: 6, 2024: 8, 2025: 9 })),
    ).toEqual([
      [2021, null],
      [2022, null],
      [2023, 6],
      [2024, 8],
      [2025, 9],
    ]);
  });

  it('gives nothing when no sale is loaded', () => {
    expect(publishedPrices([], null).map(({ price }) => price)).toEqual([
      null,
      null,
    ]);
  });
});
