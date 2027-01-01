import type { z } from 'zod';
import { NeighbourhoodRentsSchema } from './neighbourhood-rents.js';

export const CommuneRentsSchema = NeighbourhoodRentsSchema.omit({
  communeCode: true,
});

export type CommuneRents = z.infer<typeof CommuneRentsSchema>;
