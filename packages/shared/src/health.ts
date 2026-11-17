import { z } from 'zod';

/** Réponse de GET /health : l'API répond et dit si la base est joignable. */
export const HealthSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  database: z.enum(['up', 'down']),
  postgis: z.string().nullable(),
});

export type Health = z.infer<typeof HealthSchema>;
