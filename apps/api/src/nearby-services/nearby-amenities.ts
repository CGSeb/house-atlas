import {
  type AmenityKind,
  AmenityKindSchema,
  type NearbyAmenity,
  SchoolSectorSchema,
} from '@house-atlas/shared';
import { z } from 'zod';

export const SERVICE_RADIUS_METERS = 5000;
const NEARBY_METERS = 1000;

export const AmenityCandidateSchema = z.object({
  service: AmenityKindSchema,
  name: z.string().nullable(),
  sector: SchoolSectorSchema.nullable(),
  distance: z.number().nonnegative(),
});

export type AmenityCandidate = z.infer<typeof AmenityCandidateSchema>;

const byDistance = (a: AmenityCandidate, b: AmenityCandidate): number =>
  a.distance - b.distance || (a.name ?? '').localeCompare(b.name ?? '');

function nearbyAmenity(candidates: AmenityCandidate[]): NearbyAmenity {
  const [nearest] = [...candidates].sort(byDistance);
  return {
    nearest:
      nearest === undefined
        ? null
        : {
            distance: nearest.distance,
            name: nearest.name,
            sector: nearest.sector,
          },
    withinOneKm: candidates.filter(({ distance }) => distance < NEARBY_METERS)
      .length,
  };
}

export function nearbyAmenities(
  candidates: AmenityCandidate[],
): Record<AmenityKind, NearbyAmenity> {
  const of = (kind: AmenityKind): NearbyAmenity =>
    nearbyAmenity(
      candidates.filter(
        ({ service, distance }) =>
          service === kind && distance < SERVICE_RADIUS_METERS,
      ),
    );
  return {
    nursery: of('nursery'),
    nurserySchool: of('nurserySchool'),
    elementarySchool: of('elementarySchool'),
    middleSchool: of('middleSchool'),
    highSchool: of('highSchool'),
    generalPractitioner: of('generalPractitioner'),
    pharmacy: of('pharmacy'),
    emergency: of('emergency'),
    bakery: of('bakery'),
    grocery: of('grocery'),
    postOffice: of('postOffice'),
    trainStation: of('trainStation'),
  };
}
