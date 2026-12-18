export interface LoadTable {
  table: string;
  /** Columns of the frozen extract, with their PostgreSQL type. */
  source: Record<string, string>;
  /** Columns of the table, computed from the extract row `r`. */
  target: Record<string, string>;
}

const POINT = 'ST_SetSRID(ST_MakePoint(r.lon, r.lat), 4326)';
const SHAPE = (column: string): string =>
  `ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(r.${column}), 4326))`;
const AREA = `ST_Multi(ST_CollectionExtract(${SHAPE('geojson')}, 3))`;

const same = (...columns: string[]): Record<string, string> =>
  Object.fromEntries(columns.map((column) => [column, `r.${column}`]));

const plain = (table: string, source: Record<string, string>): LoadTable => ({
  table,
  source,
  target: same(...Object.keys(source)),
});

export const TABLES: readonly LoadTable[] = [
  {
    table: 'iris_zone',
    source: {
      code: 'text',
      commune_code: 'text',
      name: 'text',
      kind: 'text',
      geojson: 'text',
    },
    target: { ...same('code', 'commune_code', 'name', 'kind'), geom: AREA },
  },
  {
    table: 'address',
    source: {
      id: 'text',
      commune_code: 'text',
      number: 'text',
      street: 'text',
      postcode: 'text',
      city: 'text',
      lon: 'double precision',
      lat: 'double precision',
      parcel_ids: 'text[]',
    },
    target: {
      ...same(
        'id',
        'commune_code',
        'number',
        'street',
        'postcode',
        'city',
        'parcel_ids',
      ),
      geom: POINT,
    },
  },
  {
    table: 'parcel',
    source: {
      id: 'text',
      commune_code: 'text',
      area: 'integer',
      geojson: 'text',
    },
    target: { ...same('id', 'commune_code', 'area'), geom: AREA },
  },
  {
    table: 'building',
    source: {
      rnb_id: 'text',
      status: 'text',
      lon: 'double precision',
      lat: 'double precision',
      footprint: 'text',
    },
    target: {
      ...same('rnb_id', 'status'),
      geom: POINT,
      footprint: SHAPE('footprint'),
    },
  },
  {
    table: 'building_address',
    source: { rnb_id: 'text', address_id: 'text' },
    target: same('rnb_id', 'address_id'),
  },
  plain('energy_diagnosis', {
    id: 'text',
    commune_code: 'text',
    issued_on: 'date',
    energy_label: 'text',
    climate_label: 'text',
    building_type: 'text',
    construction_year: 'integer',
    living_area: 'double precision',
    address_id: 'text',
    rnb_id: 'text',
    is_new: 'boolean',
    building_diagnosis_id: 'text',
    insulation_overall: 'text',
    insulation_walls: 'text',
    insulation_roof: 'text',
    insulation_floor: 'text',
    insulation_windows: 'text',
    heating_energy: 'text',
    heating_system: 'text',
    hot_water_energy: 'text',
    ventilation: 'text',
    air_conditioning: 'boolean',
    summer_comfort: 'text',
    primary_energy_per_m2: 'double precision',
    annual_cost: 'double precision',
    final_energy: 'double precision',
  }),
  plain('building_characteristics', {
    rnb_id: 'text',
    group_id: 'text',
    group_building_count: 'integer',
    usage: 'text',
    construction_year: 'integer',
    wall_materials: 'text',
    roof_materials: 'text',
    level_count: 'integer',
    dwelling_count: 'integer',
    height: 'double precision',
    condominium_id: 'text',
    solar_thermal_favourable: 'boolean',
    probe_geothermal_favourable: 'boolean',
    probe_minor_geothermal: 'text',
    aquifer_geothermal_favourable: 'boolean',
    aquifer_minor_geothermal: 'text',
    aquifer_geothermal_potential: 'text',
    aquifer_well_space: 'boolean',
    is_historic_monument: 'boolean',
    in_monument_surroundings: 'boolean',
    has_plan_heritage: 'boolean',
    historic_monument_name: 'text',
    historic_monument_distance: 'integer',
    social_dwelling_count: 'integer',
    has_accessible_social_dwelling: 'boolean',
    heat_network_distance: 'text',
    heat_network_planned: 'boolean',
    in_heat_network_priority_area: 'boolean',
  }),
  plain('building_electricity', {
    group_id: 'text',
    year: 'integer',
    meter_count: 'double precision',
    consumption: 'double precision',
  }),
  plain('condominium', {
    id: 'text',
    name: 'text',
    lot_count: 'integer',
    dwelling_lot_count: 'integer',
    parking_lot_count: 'integer',
    construction_period: 'text',
    manager_type: 'text',
    mandate: 'text',
  }),
  {
    table: 'property_sale',
    source: {
      mutation_id: 'text',
      line: 'integer',
      sold_on: 'date',
      nature: 'text',
      price: 'double precision',
      commune_code: 'text',
      parcel_id: 'text',
      property_type: 'text',
      built_area: 'double precision',
      rooms: 'integer',
      land_area: 'double precision',
      lon: 'double precision',
      lat: 'double precision',
    },
    target: {
      ...same(
        'mutation_id',
        'line',
        'sold_on',
        'nature',
        'price',
        'commune_code',
        'parcel_id',
        'property_type',
        'built_area',
        'rooms',
        'land_area',
      ),
      geom: POINT,
    },
  },
  {
    table: 'clay_exposure_zone',
    source: { commune_code: 'text', level: 'integer', geojson: 'text' },
    target: { ...same('commune_code', 'level'), geom: AREA },
  },
  {
    table: 'commune_hazard',
    source: {
      commune_code: 'text',
      seismic_zone: 'integer',
      radon_class: 'integer',
    },
    target: same('commune_code', 'seismic_zone', 'radon_class'),
  },
  plain('commune_listed_risk', {
    commune_code: 'text',
    code: 'text',
    label: 'text',
    family_code: 'text',
  }),
  plain('prevention_plan', {
    commune_code: 'text',
    procedure_code: 'text',
    kind: 'text',
    name: 'text',
    risks: 'text[]',
    state: 'text',
    approved_on: 'date',
  }),
  plain('natural_disaster_order', {
    commune_code: 'text',
    order_id: 'text',
    type_code: 'text',
    type_label: 'text',
    published_on: 'date',
  }),
  {
    table: 'amenity',
    source: {
      id: 'text',
      service: 'text',
      name: 'text',
      lon: 'double precision',
      lat: 'double precision',
    },
    target: { ...same('id', 'service', 'name'), geom: POINT },
  },
  {
    table: 'school',
    source: {
      id: 'text',
      service: 'text',
      name: 'text',
      sector: 'text',
      lon: 'double precision',
      lat: 'double precision',
    },
    target: { ...same('id', 'service', 'name', 'sector'), geom: POINT },
  },
  {
    table: 'transit_stop',
    source: {
      id: 'text',
      name: 'text',
      lon: 'double precision',
      lat: 'double precision',
      lines: 'jsonb',
    },
    target: { ...same('id', 'name', 'lines'), geom: POINT },
  },
  {
    table: 'commune_rent',
    source: {
      commune_code: 'text',
      property_type: 'text',
      rent_per_sqm: 'double precision',
      lower_per_sqm: 'double precision',
      upper_per_sqm: 'double precision',
      scale: 'text',
      listings: 'integer',
      adjusted_r2: 'double precision',
    },
    target: same(
      'commune_code',
      'property_type',
      'rent_per_sqm',
      'lower_per_sqm',
      'upper_per_sqm',
      'scale',
      'listings',
      'adjusted_r2',
    ),
  },
];

/** One INSERT for a batch of extract rows passed as a JSON array in `$1`. */
export function insertSql({ table, source, target }: LoadTable): string {
  const record = Object.entries(source)
    .map(([name, type]) => `"${name}" ${type}`)
    .join(', ');
  const columns = Object.keys(target)
    .map((name) => `"${name}"`)
    .join(', ');
  const values = Object.values(target).join(', ');
  return `INSERT INTO "${table}" (${columns}) SELECT ${values} FROM json_to_recordset($1::json) AS r(${record})`;
}
