import { doublePrecision, pgTable, text } from 'drizzle-orm/pg-core';

export const heatIsland = pgTable('heat_island', {
  areaCode: text('area_code').primaryKey(),
  intensity: doublePrecision().notNull(),
});
