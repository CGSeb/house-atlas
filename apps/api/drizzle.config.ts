import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  // Tables gérées par l'extension PostGIS, à ne jamais toucher dans les migrations.
  extensionsFilters: ['postgis'],
});
