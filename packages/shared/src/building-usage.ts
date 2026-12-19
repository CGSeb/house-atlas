import { z } from 'zod';

export const BuildingUsageSchema = z.enum([
  'individualHousing',
  'collectiveHousing',
  'tertiary',
  'industrial',
  'outbuilding',
]);

export type BuildingUsage = z.infer<typeof BuildingUsageSchema>;

const BUILDING_USAGE_BY_BDNB_LABEL: Readonly<Record<string, BuildingUsage>> = {
  'Résidentiel individuel': 'individualHousing',
  'Résidentiel collectif': 'collectiveHousing',
  'Tertiaire & Autres': 'tertiary',
  Secondaire: 'industrial',
  Dépendance: 'outbuilding',
};

export function buildingUsageOfBdnbLabel(
  label: string | null,
): BuildingUsage | null {
  return label !== null && Object.hasOwn(BUILDING_USAGE_BY_BDNB_LABEL, label)
    ? (BUILDING_USAGE_BY_BDNB_LABEL[label] ?? null)
    : null;
}
