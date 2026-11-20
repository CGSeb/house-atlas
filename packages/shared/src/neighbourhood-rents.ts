import { z } from 'zod';
import { PROPERTY_TYPES } from './neighbourhood-prices.js';

const RentEstimateSchema = z.object({
  rentPerSqm: z.number().positive(),
  lowerPerSqm: z.number().positive(),
  upperPerSqm: z.number().positive(),
  scale: z.enum(['commune', 'nearbyCommunes']),
  reliability: z.enum(['reliable', 'fewListings', 'poorFit']),
});

export type RentEstimate = z.infer<typeof RentEstimateSchema>;

const PropertyTypeRentSchema = z.object({
  propertyType: z.enum(PROPERTY_TYPES),
  estimate: RentEstimateSchema.nullable(),
});

export type PropertyTypeRent = z.infer<typeof PropertyTypeRentSchema>;

export const NeighbourhoodRentsSchema = z.object({
  code: z.string(),
  communeCode: z.string(),
  propertyTypes: z.array(PropertyTypeRentSchema),
  retrievedOn: z.iso.date().nullable(),
});

export type NeighbourhoodRents = z.infer<typeof NeighbourhoodRentsSchema>;
