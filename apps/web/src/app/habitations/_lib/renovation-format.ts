import type { RenewablePotential } from '@house-atlas/shared';

type AquiferGeothermal = RenewablePotential['aquiferGeothermal'];
type AquiferVerdict = AquiferGeothermal['verdict'];
type AquiferPotential = NonNullable<AquiferGeothermal['potential']>;

const VERDICTS: Record<NonNullable<AquiferVerdict>, string> = {
  favourable: 'Favorable',
  unfavourable: 'Peu favorable',
  unknown: 'Potentiel non connu',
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
