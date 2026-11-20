import { z } from 'zod';

const AMENITY_KINDS = [
  'nursery',
  'nurserySchool',
  'elementarySchool',
  'middleSchool',
  'highSchool',
  'generalPractitioner',
  'pharmacy',
  'emergency',
  'bakery',
  'grocery',
  'postOffice',
  'trainStation',
] as const;

export const AmenityKindSchema = z.enum(AMENITY_KINDS);

export type AmenityKind = z.infer<typeof AmenityKindSchema>;

export const SchoolSectorSchema = z.enum([
  'public',
  'privateUnderContract',
  'privateOutsideContract',
]);

export type SchoolSector = z.infer<typeof SchoolSectorSchema>;

const NearestAmenitySchema = z.object({
  distance: z.number().nonnegative(),
  name: z.string().nullable(),
  sector: SchoolSectorSchema.nullable(),
});

const NearbyAmenitySchema = z.object({
  nearest: NearestAmenitySchema.nullable(),
  withinOneKm: z.number().int().nonnegative(),
});

export type NearbyAmenity = z.infer<typeof NearbyAmenitySchema>;

const TransitModeSchema = z.enum(['metro', 'tram', 'cableCar', 'bus']);

export const TransitLineSchema = z.object({
  mode: TransitModeSchema,
  name: z.string(),
});

export type TransitLine = z.infer<typeof TransitLineSchema>;

const NearbyStopSchema = z.object({
  id: z.string(),
  name: z.string(),
  distance: z.number().nonnegative(),
  lines: z.array(TransitLineSchema),
});

export type NearbyStop = z.infer<typeof NearbyStopSchema>;

export const NearbyServicesSchema = z.object({
  amenities: z.record(AmenityKindSchema, NearbyAmenitySchema),
  stop: NearbyStopSchema.nullable(),
  station: NearbyStopSchema.nullable(),
});

export type NearbyServices = z.infer<typeof NearbyServicesSchema>;
