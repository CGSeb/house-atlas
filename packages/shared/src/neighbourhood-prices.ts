import { z } from 'zod';

export const PROPERTY_TYPES = ['house', 'apartment'] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const MIN_SALES = 5;

const PriceSchema = z.object({
  medianPricePerSqm: z.number().int().positive(),
  sales: z.number().int().min(MIN_SALES),
});

const YearPricesSchema = z.object({
  year: z.number().int(),
  price: PriceSchema.nullable(),
});

const PropertyTypePricesSchema = z.object({
  propertyType: z.enum(PROPERTY_TYPES),
  price: PriceSchema.nullable(),
  years: z.array(YearPricesSchema),
});

export const NeighbourhoodPricesSchema = z.object({
  code: z.string(),
  period: z.object({ from: z.number().int(), to: z.number().int() }).nullable(),
  propertyTypes: z.array(PropertyTypePricesSchema),
});

export type NeighbourhoodPrices = z.infer<typeof NeighbourhoodPricesSchema>;
export type PropertyTypePrices = z.infer<typeof PropertyTypePricesSchema>;
