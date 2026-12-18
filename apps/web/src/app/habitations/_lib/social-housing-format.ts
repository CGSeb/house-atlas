import type { BuildingSocialHousing } from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';

export const SOCIAL_HOUSING = {
  title: 'Logements sociaux',
  note: 'Logements du parc locatif des bailleurs sociaux, selon leur déclaration au 1er janvier 2025.',
  missing:
    'Aucun immeuble ou groupe de logements sociaux recensé ici. Un logement social isolé n’est pas signalé.',
  accessibilityDetail: 'Aux personnes à mobilité réduite',
} as const;

const ACCESSIBILITY = {
  true: 'Au moins un logement accessible',
  false: 'Aucun logement accessible signalé',
  null: 'Non renseignée',
} as const;

export function socialDwellingsLabel(count: number): string {
  return `${formatWholeNumber(count)} logements sociaux`;
}

export function socialDwellingsDetail(
  socialCount: number,
  totalCount: number | null,
): string | null {
  if (totalCount === null || totalCount < socialCount) return null;
  return totalCount === socialCount
    ? 'Tous les logements recensés'
    : `Sur les ${formatWholeNumber(totalCount)} logements recensés`;
}

export function accessibilityLabel(
  hasAccessibleDwelling: BuildingSocialHousing['hasAccessibleDwelling'],
): string {
  return ACCESSIBILITY[`${hasAccessibleDwelling}`];
}
