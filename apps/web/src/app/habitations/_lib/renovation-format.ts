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

function aquiferReason({
  verdict,
  potential,
  wellSpace,
}: AquiferGeothermal): string | null {
  if (verdict !== 'unfavourable' || potential === null) return null;
  if (LOW_POTENTIALS.includes(potential)) return 'Nappe au potentiel faible';
  if (HIGH_POTENTIALS.includes(potential) && wellSpace === false) {
    return 'Pas la place pour deux puits sur la parcelle';
  }
  return null;
}

export function aquiferDetailLines(
  aquifer: AquiferGeothermal,
): (string | null)[] {
  return [
    minorGeothermalLabel(aquifer.minorGeothermal),
    aquiferReason(aquifer),
  ];
}
