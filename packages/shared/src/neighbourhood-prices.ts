import { z } from 'zod';

/** Dwelling types whose prices are given, in the order the sheet shows them. */
export const PROPERTY_TYPES = ['house', 'apartment'] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

/** Fewest sales a published median may rest on, so that no price is the one of a single sale. */
export const MIN_SALES = 5;

/** A median price per square metre, rounded to ten euros, and the number of sales it rests on. */
const PriceSchema = z.object({
  medianPricePerSqm: z.number().int().positive(),
  sales: z.number().int().min(MIN_SALES),
});

const YearPricesSchema = z.object({
  year: z.number().int(),
  /** Null when the year has too few sales, or hides the one that has. */
  price: PriceSchema.nullable(),
});

const PropertyTypePricesSchema = z.object({
  propertyType: z.enum(PROPERTY_TYPES),
  /** Null when the period has too few sales; the years are then empty. */
  price: PriceSchema.nullable(),
  /** Every year of the period, oldest first. */
  years: z.array(YearPricesSchema),
});

/**
 * Response of GET /neighbourhoods/:code/prices: aggregates of the DVF sales of
 * the neighbourhood, never a sale of its own.
 */
export const NeighbourhoodPricesSchema = z.object({
  code: z.string(),
  /** The calendar years of the sales, the same for every neighbourhood; null when no sale is loaded. */
  period: z.object({ from: z.number().int(), to: z.number().int() }).nullable(),
  propertyTypes: z.array(PropertyTypePricesSchema),
});

export type NeighbourhoodPrices = z.infer<typeof NeighbourhoodPricesSchema>;
export type PropertyTypePrices = z.infer<typeof PropertyTypePricesSchema>;
