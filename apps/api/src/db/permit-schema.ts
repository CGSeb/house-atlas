import { date, integer, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';

export const parcelPermit = pgTable(
  'parcel_permit',
  {
    parcelId: text('parcel_id').notNull(),
    permitNumber: text('permit_number').notNull(),
    kind: text().notNull(),
    authorizedOn: date('authorized_on'),
    nature: text(),
    createdDwellingCount: integer('created_dwelling_count'),
    createdHousingArea: integer('created_housing_area'),
    createdPremisesArea: integer('created_premises_area'),
    progress: text(),
    link: text().notNull(),
  },
  (table) => [primaryKey({ columns: [table.parcelId, table.permitNumber] })],
);
