import {
  customType,
  date,
  doublePrecision,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
} from 'drizzle-orm/pg-core';

const geometry = (type: 'Point' | 'MultiPolygon' | 'Geometry') =>
  customType<{ data: string; driverData: string }>({
    dataType: () => `geometry(${type},4326)`,
  });

const point = geometry('Point');
const multiPolygon = geometry('MultiPolygon');
const anyGeometry = geometry('Geometry');

/** When the loaded extract was retrieved from its sources: one row, written by the pipeline with the territory. */
export const dataExtract = pgTable('data_extract', {
  retrievedOn: date('retrieved_on').primaryKey(),
});

export const irisZone = pgTable(
  'iris_zone',
  {
    code: text().primaryKey(),
    communeCode: text('commune_code').notNull(),
    name: text().notNull(),
    kind: text().notNull(),
    geom: multiPolygon().notNull(),
  },
  (table) => [index('iris_zone_geom_idx').using('gist', table.geom)],
);

export const address = pgTable(
  'address',
  {
    id: text().primaryKey(),
    communeCode: text('commune_code').notNull(),
    number: text(),
    street: text().notNull(),
    postcode: text(),
    city: text().notNull(),
    parcelIds: text('parcel_ids').array().notNull(),
    geom: point().notNull(),
  },
  (table) => [
    index('address_commune_code_idx').on(table.communeCode),
    index('address_geom_idx').using('gist', table.geom),
  ],
);

export const parcel = pgTable(
  'parcel',
  {
    id: text().primaryKey(),
    communeCode: text('commune_code').notNull(),
    area: integer(),
    geom: multiPolygon().notNull(),
  },
  (table) => [
    index('parcel_commune_code_idx').on(table.communeCode),
    index('parcel_geom_idx').using('gist', table.geom),
  ],
);

export const building = pgTable(
  'building',
  {
    rnbId: text('rnb_id').primaryKey(),
    status: text().notNull(),
    geom: point().notNull(),
    footprint: anyGeometry(),
  },
  (table) => [index('building_geom_idx').using('gist', table.geom)],
);

export const buildingAddress = pgTable(
  'building_address',
  {
    rnbId: text('rnb_id').notNull(),
    addressId: text('address_id').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.rnbId, table.addressId] }),
    index('building_address_address_id_idx').on(table.addressId),
  ],
);

export const energyDiagnosis = pgTable(
  'energy_diagnosis',
  {
    id: text().primaryKey(),
    communeCode: text('commune_code'),
    issuedOn: date('issued_on'),
    energyLabel: text('energy_label'),
    climateLabel: text('climate_label'),
    buildingType: text('building_type'),
    constructionYear: integer('construction_year'),
    livingArea: doublePrecision('living_area'),
    addressId: text('address_id'),
    rnbId: text('rnb_id'),
  },
  (table) => [
    index('energy_diagnosis_address_id_idx').on(table.addressId),
    index('energy_diagnosis_rnb_id_idx').on(table.rnbId),
  ],
);

/** No street address on purpose: sales are only reachable through their parcel (LPF art. R112 A-3). */
export const propertySale = pgTable(
  'property_sale',
  {
    mutationId: text('mutation_id').notNull(),
    line: integer().notNull(),
    soldOn: date('sold_on').notNull(),
    nature: text().notNull(),
    price: doublePrecision(),
    communeCode: text('commune_code').notNull(),
    parcelId: text('parcel_id'),
    propertyType: text('property_type'),
    builtArea: doublePrecision('built_area'),
    rooms: integer(),
    landArea: doublePrecision('land_area'),
    geom: point(),
  },
  (table) => [
    primaryKey({ columns: [table.mutationId, table.line] }),
    index('property_sale_parcel_id_idx').on(table.parcelId),
    index('property_sale_geom_idx').using('gist', table.geom),
    index('property_sale_sold_on_idx').on(table.soldOn),
  ],
);
