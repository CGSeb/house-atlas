import { COMMUNE_CODES } from './config.ts';
import { SERVICE_RADIUS_METERS } from './sources/zone.ts';
import { sqlList } from './sql.ts';

export interface Check {
  id: string;
  /** Smallest accepted share of matching rows, from 0 to 1. */
  minimum: number;
  /** Returns one row with the integer columns `matched` and `total`. */
  sql: string;
}

export interface CheckResult {
  id: string;
  matched: number;
  total: number;
  rate: number;
  minimum: number;
  passed: boolean;
}

const NEW_DIAGNOSES_ATTACHED_AT_REFERENCE_EXTRACT = 295;
const HEAT_ISLAND_AREAS_AT_REFERENCE_VINTAGE = 1955;

const share = (from: string, condition: string): string =>
  `SELECT count(*) FILTER (WHERE ${condition})::int AS matched, count(*)::int AS total FROM ${from}`;

const exists = (table: string, condition: string): string =>
  `EXISTS (SELECT 1 FROM ${table} WHERE ${condition})`;

const validGeometry = (table: string, column: string, minimum = 1): Check => ({
  id: `${table}.${column}-is-valid`,
  minimum,
  sql: share(
    `${table} t WHERE t.${column} IS NOT NULL`,
    `ST_IsValid(t.${column})`,
  ),
});

export const everyCommune = (
  table: string,
  communes: readonly string[] = COMMUNE_CODES,
): Check => ({
  id: `${table}-covers-every-commune`,
  minimum: 1,
  sql: `SELECT count(DISTINCT commune_code) FILTER (WHERE commune_code = ANY(ARRAY${sqlList(communes)}))::int AS matched, ${communes.length} AS total FROM ${table}`,
});

const withinServiceRadius = (place: string, other: string): string =>
  `ST_DWithin(${place}.geom::geography, ${other}.geom::geography, ${SERVICE_RADIUS_METERS}, false)`;

const liesNearAnAddress = (table: string): Check => ({
  id: `${table}-lies-near-an-address`,
  minimum: 1,
  sql: share(`${table} t`, exists('address a', withinServiceRadius('t', 'a'))),
});

export const CHECKS: readonly Check[] = [
  everyCommune('iris_zone'),
  {
    id: 'iris-has-census-housing',
    minimum: 1,
    sql: share('iris_zone z', exists('housing_census h', 'h.iris_code=z.code')),
  },
  everyCommune('address'),
  everyCommune('parcel'),
  validGeometry('iris_zone', 'geom'),
  validGeometry('parcel', 'geom'),
  validGeometry('building', 'footprint'),
  validGeometry('clay_exposure_zone', 'geom'),
  validGeometry('noise_exposure_zone', 'geom'),
  {
    id: 'commune-has-seismic-zone-and-radon-class',
    minimum: 1,
    sql: share(
      '(SELECT DISTINCT commune_code FROM address) a',
      exists(
        'commune_hazard h',
        'h.commune_code = a.commune_code AND h.seismic_zone IS NOT NULL AND h.radon_class IS NOT NULL',
      ),
    ),
  },
  {
    id: 'commune-has-apartment-and-house-rents',
    minimum: 1,
    sql: share(
      '(SELECT DISTINCT commune_code FROM address) a',
      `(SELECT count(DISTINCT r.property_type) FROM commune_rent r WHERE r.commune_code = a.commune_code AND r.property_type IN ('apartment', 'house')) = 2`,
    ),
  },
  {
    id: 'address-parcels-exist',
    minimum: 0.97,
    sql: share(
      '(SELECT unnest(parcel_ids) AS id FROM address) a',
      exists('parcel p', 'p.id = a.id'),
    ),
  },
  {
    id: 'address-lies-in-its-commune-iris',
    minimum: 0.99,
    sql: share(
      'address a',
      exists(
        'iris_zone z',
        'z.commune_code = a.commune_code AND ST_Intersects(z.geom, a.geom)',
      ),
    ),
  },
  {
    id: 'building-lies-in-an-iris',
    minimum: 0.99,
    sql: share(
      'building b',
      exists('iris_zone z', 'ST_Intersects(z.geom, b.geom)'),
    ),
  },
  {
    id: 'building-address-exists',
    minimum: 0.95,
    sql: share(
      'building_address l',
      exists('address a', 'a.id = l.address_id'),
    ),
  },
  {
    id: 'diagnosis-address-exists',
    minimum: 0.93,
    sql: share(
      'energy_diagnosis d WHERE d.address_id IS NOT NULL',
      exists('address a', 'a.id = d.address_id'),
    ),
  },
  {
    id: 'diagnosis-has-an-address',
    minimum: 0.99,
    sql: share(
      'energy_diagnosis d WHERE NOT d.is_new',
      'd.address_id IS NOT NULL',
    ),
  },
  {
    id: 'new-diagnosis-attachment-does-not-regress',
    minimum: 0.99,
    sql: `SELECT count(*) FILTER (WHERE address_id IS NOT NULL OR rnb_id IS NOT NULL)::int AS matched, ${NEW_DIAGNOSES_ATTACHED_AT_REFERENCE_EXTRACT} AS total FROM energy_diagnosis WHERE is_new`,
  },
  {
    id: 'building-has-a-bdnb-group',
    minimum: 0.95,
    sql: share(
      'building b',
      exists('building_characteristics c', 'c.rnb_id = b.rnb_id'),
    ),
  },
  {
    id: 'building-has-renewable-potential',
    minimum: 0.9,
    sql: share(
      'building_characteristics c',
      'c.solar_thermal_favourable IS NOT NULL',
    ),
  },
  {
    id: 'collective-building-has-electricity',
    minimum: 0.8,
    sql: share(
      `building_characteristics c WHERE c.usage = 'Résidentiel collectif' AND c.dwelling_count >= 10`,
      exists('building_electricity e', 'e.group_id = c.group_id'),
    ),
  },
  {
    id: 'monument-surroundings-have-a-name',
    minimum: 0.95,
    sql: share(
      'building_characteristics c WHERE c.in_monument_surroundings',
      'c.historic_monument_name IS NOT NULL',
    ),
  },
  {
    id: 'social-dwellings-fit-the-building',
    minimum: 0.9,
    sql: share(
      'building_characteristics c WHERE c.social_dwelling_count IS NOT NULL AND c.dwelling_count IS NOT NULL',
      'c.social_dwelling_count <= c.dwelling_count',
    ),
  },
  {
    id: 'heat-network-is-near-non-individual-buildings',
    minimum: 0.9,
    sql: share(
      'building_characteristics c WHERE c.heat_network_distance IS NOT NULL',
      `c.usage IS DISTINCT FROM 'Résidentiel individuel'`,
    ),
  },
  {
    id: 'bdnb-condominium-is-registered',
    minimum: 0.95,
    sql: share(
      '(SELECT DISTINCT condominium_id AS id FROM building_characteristics WHERE condominium_id IS NOT NULL) c',
      exists('condominium r', 'r.id = c.id'),
    ),
  },
  {
    id: 'diagnosis-building-exists',
    minimum: 0.98,
    sql: share(
      'energy_diagnosis d WHERE d.rnb_id IS NOT NULL',
      exists('building b', 'b.rnb_id = d.rnb_id'),
    ),
  },
  {
    id: 'sale-parcel-exists',
    minimum: 0.96,
    sql: share('property_sale s', exists('parcel p', 'p.id = s.parcel_id')),
  },
  {
    id: 'permit-parcel-exists',
    minimum: 0.95,
    sql: share('parcel_permit t', exists('parcel p', 'p.id = t.parcel_id')),
  },
  {
    id: 'heat-island-covers-the-studied-areas',
    minimum: 0.99,
    sql: `SELECT count(*)::int AS matched, ${HEAT_ISLAND_AREAS_AT_REFERENCE_VINTAGE} AS total FROM heat_island`,
  },
  {
    id: 'iris-has-living-standard',
    minimum: 1,
    sql: share(
      'iris_zone z',
      exists('living_standard ls', 'ls.area_code = z.code'),
    ),
  },
  {
    id: 'commune-has-living-standard',
    minimum: 1,
    sql: share(
      '(SELECT DISTINCT commune_code FROM iris_zone) c',
      exists('living_standard ls', 'ls.area_code = c.commune_code'),
    ),
  },
  {
    id: 'address-has-internet-data',
    minimum: 0.9,
    sql: share(
      'address a',
      exists('internet_address i', 'i.address_id = a.id'),
    ),
  },
  {
    id: 'internet-address-has-an-access',
    minimum: 0.99,
    sql: share(
      'internet_address i',
      exists('internet_access x', 'x.address_id = i.address_id'),
    ),
  },
  {
    id: 'internet-address-has-fibre',
    minimum: 0.9,
    sql: share(
      'internet_address i',
      exists(
        'internet_access x',
        `x.address_id = i.address_id AND x.technology = 'fibre'`,
      ),
    ),
  },
  liesNearAnAddress('amenity'),
  liesNearAnAddress('school'),
  liesNearAnAddress('transit_stop'),
  {
    id: 'address-has-a-transit-stop-nearby',
    minimum: 1,
    sql: share(
      'address a',
      exists('transit_stop s', withinServiceRadius('s', 'a')),
    ),
  },
];

export function evaluateCheck(
  check: Pick<Check, 'id' | 'minimum'>,
  { matched, total }: { matched: number; total: number },
): CheckResult {
  const rate = total === 0 ? 0 : matched / total;
  return {
    id: check.id,
    matched,
    total,
    rate: Math.round(rate * 10_000) / 10_000,
    minimum: check.minimum,
    passed: total > 0 && rate >= check.minimum,
  };
}
