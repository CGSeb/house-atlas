import { z } from 'zod';
import { LivingStandardSchema } from './living-standard.js';
import { IrisKindSchema, NeighbourhoodSchema } from './neighbourhood.js';

export const CommuneParamsSchema = z.object({
  code: z.string().regex(/^(\d{2}|2A|2B)\d{3}$/),
});

export type CommuneParams = z.infer<typeof CommuneParamsSchema>;

export const CommuneSchema = NeighbourhoodSchema.pick({
  code: true,
  name: true,
  buildings: true,
  energyLabels: true,
  constructionPeriods: true,
  housing: true,
}).extend({
  livingStandard: LivingStandardSchema,
  neighbourhoods: z.array(
    z.object({ code: z.string(), name: z.string(), kind: IrisKindSchema }),
  ),
});

export type Commune = z.infer<typeof CommuneSchema>;
