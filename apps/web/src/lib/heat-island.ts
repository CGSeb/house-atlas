import type { Neighbourhood } from '@house-atlas/shared';

export type HeatIsland = NonNullable<Neighbourhood['heatIsland']>;

type HeatIslandLevel = HeatIsland['level'];

const intensity = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'always',
});

export function heatIslandIntensity(heatIsland: HeatIsland): string {
  return intensity.format(heatIsland.intensity);
}

export const HEAT_ISLAND_PAGE_LEVELS: Record<HeatIslandLevel, string> = {
  low: 'Moins marqué que dans la plupart des quartiers étudiés',
  medium: 'Dans la moyenne des quartiers étudiés',
  high: 'Plus marqué que dans la plupart des quartiers étudiés',
};

export const HEAT_ISLAND_SHEET_LEVELS: Record<HeatIslandLevel, string> = {
  low: 'Écart maximal estimé, moins marqué qu’ailleurs',
  medium: 'Écart maximal estimé, dans la moyenne',
  high: 'Écart maximal estimé, plus marqué qu’ailleurs',
};
