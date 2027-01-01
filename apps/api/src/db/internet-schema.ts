import { integer, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';

export const internetAddress = pgTable('internet_address', {
  addressId: text('address_id').primaryKey(),
  buildingCount: integer('building_count').notNull(),
});

export const internetAccess = pgTable(
  'internet_access',
  {
    addressId: text('address_id').notNull(),
    technology: text().notNull(),
    buildingCount: integer('building_count').notNull(),
    downloadClass: text('download_class').notNull(),
    operators: text().array().notNull(),
  },
  (table) => [primaryKey({ columns: [table.addressId, table.technology] })],
);
