import type { TestProject } from 'vitest/node';
import { createTestDatabase } from './database.js';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

export default async function setup(
  project: TestProject,
): Promise<() => Promise<void>> {
  const database = await createTestDatabase();
  project.provide('databaseUrl', database.url);
  // AppModule reads DATABASE_URL when it is imported, before any test hook runs.
  process.env['DATABASE_URL'] = database.url;
  return database.drop;
}
