import { z } from 'zod';

/** Response of GET /health: the API answers and reports whether the database is reachable. */
export const HealthSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  database: z.enum(['up', 'down']),
  postgis: z.string().nullable(),
});

export type Health = z.infer<typeof HealthSchema>;
