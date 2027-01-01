import {
  AQUIFER_POTENTIALS,
  MINOR_GEOTHERMAL_ELIGIBILITIES,
  type RenewablePotential,
} from '@house-atlas/shared';
import { buildingCharacteristics } from '../db/schema.js';

export const RENEWABLE_COLUMNS = {
  solarThermalFavourable: buildingCharacteristics.solarThermalFavourable,
  probeGeothermalFavourable: buildingCharacteristics.probeGeothermalFavourable,
  probeMinorGeothermal: buildingCharacteristics.probeMinorGeothermal,
  aquiferGeothermalFavourable:
    buildingCharacteristics.aquiferGeothermalFavourable,
  aquiferMinorGeothermal: buildingCharacteristics.aquiferMinorGeothermal,
  aquiferGeothermalPotential:
    buildingCharacteristics.aquiferGeothermalPotential,
  aquiferWellSpace: buildingCharacteristics.aquiferWellSpace,
};

export type RenewableRecord = Pick<
  typeof buildingCharacteristics.$inferSelect,
  keyof typeof RENEWABLE_COLUMNS
>;

type AquiferPotential = RenewablePotential['aquiferGeothermal']['potential'];

const UNCERTAIN_POTENTIALS: readonly AquiferPotential[] = [
  'unstudied',
  'unknown',
  'random',
];

const oneOf = <T extends string>(
  codes: readonly T[],
  value: string | null,
): T | null => codes.find((code) => code === value) ?? null;

const verdict = (
  favourable: boolean | null,
): RenewablePotential['solarThermal']['verdict'] => {
  if (favourable === null) return null;
  return favourable ? 'favourable' : 'unfavourable';
};

function aquiferVerdict(
  favourable: boolean | null,
  potential: AquiferPotential,
): RenewablePotential['aquiferGeothermal']['verdict'] {
  if (favourable === false && UNCERTAIN_POTENTIALS.includes(potential)) {
    return 'unknown';
  }
  return verdict(favourable);
}

export function renewablePotential(
  record: RenewableRecord,
): RenewablePotential | null {
  if (
    record.solarThermalFavourable === null &&
    record.probeGeothermalFavourable === null &&
    record.aquiferGeothermalFavourable === null
  ) {
    return null;
  }
  const potential = oneOf(
    AQUIFER_POTENTIALS,
    record.aquiferGeothermalPotential,
  );
  return {
    solarThermal: { verdict: verdict(record.solarThermalFavourable) },
    probeGeothermal: {
      verdict: verdict(record.probeGeothermalFavourable),
      minorGeothermal: oneOf(
        MINOR_GEOTHERMAL_ELIGIBILITIES,
        record.probeMinorGeothermal,
      ),
    },
    aquiferGeothermal: {
      verdict: aquiferVerdict(record.aquiferGeothermalFavourable, potential),
      minorGeothermal: oneOf(
        MINOR_GEOTHERMAL_ELIGIBILITIES,
        record.aquiferMinorGeothermal,
      ),
      potential,
      wellSpace: record.aquiferWellSpace,
    },
  };
}
