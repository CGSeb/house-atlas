import type { NoiseBand } from '@house-atlas/shared';

const NOISE_EXPLANATION =
  'Le Lden est le niveau sonore moyen sur 24 h, pondéré A. Les cartes de bruit ne couvrent que les grandes infrastructures de transport : une adresse hors zone n’est pas pour autant silencieuse.';

export function noiseValue(band: NoiseBand | null): string {
  if (band === null) return 'Aucune zone cartographiée';
  return band.high === null
    ? `plus de ${band.low} dB`
    : `${band.low} à ${band.high} dB`;
}

export function noiseExplanation(): string {
  return NOISE_EXPLANATION;
}
