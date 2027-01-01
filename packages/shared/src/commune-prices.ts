import { z } from 'zod';
import { NeighbourhoodPricesSchema } from './neighbourhood-prices.js';

export const CommunePricesSchema = NeighbourhoodPricesSchema.extend({
  neighbourhoods: z.array(
    z.object({
      code: z.string(),
      medianPricePerSqm: z.number().int().positive().nullable(),
    }),
  ),
});

export type CommunePrices = z.infer<typeof CommunePricesSchema>;
