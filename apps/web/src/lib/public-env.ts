import { z } from 'zod';

const PublicEnvSchema = z.object({
  NEXT_PUBLIC_MAP_STYLE_URL: z
    .url()
    .default(
      'https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/standard.json',
    ),
});

/** Variables inlined into the browser bundle: each one is read by its full name so Next.js can replace it at build time. */
export const publicEnv = PublicEnvSchema.parse({
  NEXT_PUBLIC_MAP_STYLE_URL: process.env.NEXT_PUBLIC_MAP_STYLE_URL,
});
