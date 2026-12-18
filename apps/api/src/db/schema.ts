import {
  boolean,
  customType,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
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

export const sourceExtract = pgTable('source_extract', {
  source: text().primaryKey(),
  retrievedOn: date('retrieved_on').notNull(),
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
    isNew: boolean('is_new').notNull().default(false),
    buildingDiagnosisId: text('building_diagnosis_id'),
    insulationOverall: text('insulation_overall'),
    insulationWalls: text('insulation_walls'),
    insulationRoof: text('insulation_roof'),
    insulationFloor: text('insulation_floor'),
    insulationWindows: text('insulation_windows'),
    heatingEnergy: text('heating_energy'),
    heatingSystem: text('heating_system'),
    hotWaterEnergy: text('hot_water_energy'),
    ventilation: text(),
    airConditioning: boolean('air_conditioning'),
    summerComfort: text('summer_comfort'),
    primaryEnergyPerM2: doublePrecision('primary_energy_per_m2'),
    annualCost: doublePrecision('annual_cost'),
    finalEnergy: doublePrecision('final_energy'),
  },
  (table) => [
    index('energy_diagnosis_address_id_idx').on(table.addressId),
    index('energy_diagnosis_rnb_id_idx').on(table.rnbId),
  ],
);

export const buildingCharacteristics = pgTable(
  'building_characteristics',
  {
    rnbId: text('rnb_id').primaryKey(),
    groupId: text('group_id').notNull(),
    groupBuildingCount: integer('group_building_count').notNull(),
    usage: text(),
    constructionYear: integer('construction_year'),
    wallMaterials: text('wall_materials'),
    roofMaterials: text('roof_materials'),
    levelCount: integer('level_count'),
    dwellingCount: integer('dwelling_count'),
    height: doublePrecision(),
    condominiumId: text('condominium_id'),
    solarThermalFavourable: boolean('solar_thermal_favourable'),
    probeGeothermalFavourable: boolean('probe_geothermal_favourable'),
    probeMinorGeothermal: text('probe_minor_geothermal'),
    aquiferGeothermalFavourable: boolean('aquifer_geothermal_favourable'),
    aquiferMinorGeothermal: text('aquifer_minor_geothermal'),
    aquiferGeothermalPotential: text('aquifer_geothermal_potential'),
    aquiferWellSpace: boolean('aquifer_well_space'),
    isHistoricMonument: boolean('is_historic_monument'),
    inMonumentSurroundings: boolean('in_monument_surroundings'),
    hasPlanHeritage: boolean('has_plan_heritage'),
    historicMonumentName: text('historic_monument_name'),
    socialDwellingCount: integer('social_dwelling_count'),
    hasAccessibleSocialDwelling: boolean('has_accessible_social_dwelling'),
    historicMonumentDistance: integer('historic_monument_distance'),
  },
  (table) => [index('building_characteristics_group_id_idx').on(table.groupId)],
);

export const buildingElectricity = pgTable(
  'building_electricity',
  {
    groupId: text('group_id').notNull(),
    year: integer().notNull(),
    meterCount: doublePrecision('meter_count').notNull(),
    consumption: doublePrecision().notNull(),
  },
  (table) => [primaryKey({ columns: [table.groupId, table.year] })],
);

export const condominium = pgTable('condominium', {
  id: text().primaryKey(),
  name: text(),
  lotCount: integer('lot_count'),
  dwellingLotCount: integer('dwelling_lot_count'),
  parkingLotCount: integer('parking_lot_count'),
  constructionPeriod: text('construction_period'),
  managerType: text('manager_type'),
  mandate: text(),
});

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

export const clayExposureZone = pgTable(
  'clay_exposure_zone',
  {
    communeCode: text('commune_code').notNull(),
    level: integer().notNull(),
    geom: multiPolygon().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.communeCode, table.level] }),
    index('clay_exposure_zone_geom_idx').using('gist', table.geom),
  ],
);

export const communeHazard = pgTable('commune_hazard', {
  communeCode: text('commune_code').primaryKey(),
  seismicZone: integer('seismic_zone'),
  radonClass: integer('radon_class'),
});

export const communeListedRisk = pgTable(
  'commune_listed_risk',
  {
    communeCode: text('commune_code').notNull(),
    code: text().notNull(),
    label: text().notNull(),
    familyCode: text('family_code').notNull(),
  },
  (table) => [primaryKey({ columns: [table.communeCode, table.code] })],
);

export const preventionPlan = pgTable(
  'prevention_plan',
  {
    communeCode: text('commune_code').notNull(),
    procedureCode: text('procedure_code').notNull(),
    kind: text().notNull(),
    name: text().notNull(),
    risks: text().array().notNull(),
    state: text().notNull(),
    approvedOn: date('approved_on'),
  },
  (table) => [
    primaryKey({ columns: [table.communeCode, table.procedureCode] }),
  ],
);

export const naturalDisasterOrder = pgTable(
  'natural_disaster_order',
  {
    communeCode: text('commune_code').notNull(),
    orderId: text('order_id').notNull(),
    typeCode: text('type_code').notNull(),
    typeLabel: text('type_label').notNull(),
    publishedOn: date('published_on').notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.communeCode, table.orderId, table.typeCode],
    }),
  ],
);

export const amenity = pgTable(
  'amenity',
  {
    id: text().primaryKey(),
    service: text().notNull(),
    name: text(),
    geom: point().notNull(),
  },
  (table) => [index('amenity_geom_idx').using('gist', table.geom)],
);

export const school = pgTable(
  'school',
  {
    id: text().notNull(),
    service: text().notNull(),
    name: text().notNull(),
    sector: text().notNull(),
    geom: point().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.id, table.service] }),
    index('school_geom_idx').using('gist', table.geom),
  ],
);

export const transitStop = pgTable(
  'transit_stop',
  {
    id: text().primaryKey(),
    name: text().notNull(),
    lines: jsonb().notNull(),
    geom: point().notNull(),
  },
  (table) => [index('transit_stop_geom_idx').using('gist', table.geom)],
);

export const communeRent = pgTable(
  'commune_rent',
  {
    communeCode: text('commune_code').notNull(),
    propertyType: text('property_type').notNull(),
    rentPerSqm: doublePrecision('rent_per_sqm').notNull(),
    lowerPerSqm: doublePrecision('lower_per_sqm').notNull(),
    upperPerSqm: doublePrecision('upper_per_sqm').notNull(),
    scale: text().notNull(),
    listings: integer().notNull(),
    adjustedR2: doublePrecision('adjusted_r2').notNull(),
  },
  (table) => [primaryKey({ columns: [table.communeCode, table.propertyType] })],
);
