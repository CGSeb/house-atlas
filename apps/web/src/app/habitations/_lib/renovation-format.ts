import type { RenewablePotential } from '@house-atlas/shared';

type AquiferGeothermal = RenewablePotential['aquiferGeothermal'];
type AquiferVerdict = AquiferGeothermal['verdict'];
type MinorGeothermal = AquiferGeothermal['minorGeothermal'];
type AquiferPotential = NonNullable<AquiferGeothermal['potential']>;

export const MISSING_RENEWABLE =
  'Aucune indication sur les énergies renouvelables pour ce bâtiment.';

const VERDICTS: Record<NonNullable<AquiferVerdict>, string> = {
  favourable: 'Favorable',
  unfavourable: 'Peu favorable',
  unknown: 'Potentiel non connu',
};

const MINOR_GEOTHERMAL: Record<NonNullable<MinorGeothermal>, string> = {
  eligible: 'Déclaration simple (géothermie de minime importance)',
  expertOpinion: 'Déclaration avec l’avis d’un expert agréé',
  ineligible: 'Hors régime simplifié : autorisation nécessaire',
};

const LOW_POTENTIALS: readonly AquiferPotential[] = ['veryLow', 'low', 'none'];
const HIGH_POTENTIALS: readonly AquiferPotential[] = [
  'medium',
  'high',
  'veryHigh',
];

export function verdictLabel(verdict: AquiferVerdict): string {
  return verdict === null ? 'Non renseigné' : VERDICTS[verdict];
}

export function minorGeothermalLabel(
  minorGeothermal: MinorGeothermal,
): string | null {
  return minorGeothermal === null ? null : MINOR_GEOTHERMAL[minorGeothermal];
}

export type AquiferReasonKind = 'lowPotential' | 'noWellSpace';

export function aquiferReasonKind({
  verdict,
  potential,
  wellSpace,
}: AquiferGeothermal): AquiferReasonKind | null {
  if (verdict !== 'unfavourable' || potential === null) return null;
  if (LOW_POTENTIALS.includes(potential)) return 'lowPotential';
  if (HIGH_POTENTIALS.includes(potential) && wellSpace === false) {
    return 'noWellSpace';
  }
  return null;
}

const AQUIFER_REASONS: Record<AquiferReasonKind, string> = {
  lowPotential: 'Nappe au potentiel faible',
  noWellSpace: 'Pas la place pour deux puits sur la parcelle',
};

function aquiferReason(aquifer: AquiferGeothermal): string | null {
  const kind = aquiferReasonKind(aquifer);
  return kind === null ? null : AQUIFER_REASONS[kind];
}

export function aquiferDetailLines(
  aquifer: AquiferGeothermal,
): (string | null)[] {
  return [
    minorGeothermalLabel(aquifer.minorGeothermal),
    aquiferReason(aquifer),
  ];
}
