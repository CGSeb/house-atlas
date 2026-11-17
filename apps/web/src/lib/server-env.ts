import { z } from 'zod';

const ServerEnvSchema = z.object({
  API_URL: z.url().default('http://localhost:4000'),
});

/** Variables read on the server only. Never import this module from a client component. */
export const serverEnv = ServerEnvSchema.parse({
  API_URL: process.env.API_URL,
});
