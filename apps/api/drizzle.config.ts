import { defineConfig } from 'drizzle-kit';
import { loadRootEnvFile, validateEnv } from './src/config/env.js';

loadRootEnvFile();

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: validateEnv(process.env).DATABASE_URL,
  },
  extensionsFilters: ['postgis'],
});
