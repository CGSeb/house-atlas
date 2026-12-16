import { z } from 'zod';

const count = z.number().int().nonnegative();

const TerritoryZoneSchema = z.object({
  code: z.string(),
  name: z.string(),
  path: z.string(),
});

export const TerritorySchema = z.object({
  neighbourhoods: count,
  buildings: count,
  diagnoses: count,
  outline: z
    .object({
      viewBox: z.string(),
      zones: z.array(TerritoryZoneSchema),
    })
    .nullable(),
});

export type Territory = z.infer<typeof TerritorySchema>;
