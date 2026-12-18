import type { BuildingSocialHousing } from '@house-atlas/shared';
import { buildingCharacteristics } from '../db/schema.js';

export const SOCIAL_HOUSING_COLUMNS = {
  socialDwellingCount: buildingCharacteristics.socialDwellingCount,
  hasAccessibleSocialDwelling:
    buildingCharacteristics.hasAccessibleSocialDwelling,
};

export type SocialHousingRecord = Pick<
  typeof buildingCharacteristics.$inferSelect,
  keyof typeof SOCIAL_HOUSING_COLUMNS
>;

const MIN_SOCIAL_DWELLINGS = 2;

export function buildingSocialHousing(
  record: SocialHousingRecord,
): BuildingSocialHousing | null {
  const dwellingCount = record.socialDwellingCount;
  if (dwellingCount === null || dwellingCount < MIN_SOCIAL_DWELLINGS) {
    return null;
  }
  return {
    dwellingCount,
    hasAccessibleDwelling: record.hasAccessibleSocialDwelling,
  };
}
