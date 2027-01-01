import type { CommuneRents, PropertyType } from '@house-atlas/shared';

const tenth = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const NO_RENT_ESTIMATE = 'Aucune estimation';

export function rentPerSqmOf(
  rents: Pick<CommuneRents, 'propertyTypes'>,
  type: PropertyType,
): string | null {
  const estimate = rents.propertyTypes.find(
    ({ propertyType }) => propertyType === type,
  )?.estimate;
  return estimate === undefined || estimate === null
    ? null
    : tenth.format(estimate.rentPerSqm);
}
