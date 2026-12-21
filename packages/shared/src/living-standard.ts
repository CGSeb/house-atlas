import { z } from 'zod';

export const LivingStandardSchema = z.object({
  median: z.number().int().nullable(),
  middleHalf: z
    .object({ from: z.number().int(), to: z.number().int() })
    .nullable(),
  franceMedian: z.number().int(),
});
