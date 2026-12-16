import type { Commune } from '@house-atlas/shared';

type CommuneNeighbourhood = Commune['neighbourhoods'][number];

export function wholeCommuneOf({
  neighbourhoods,
}: Pick<Commune, 'neighbourhoods'>): CommuneNeighbourhood | null {
  const [only, ...others] = neighbourhoods;
  return only?.kind === 'wholeCommune' && others.length === 0 ? only : null;
}

export const neighbourhoodCountLabel = (count: number): string =>
  count === 1 ? '1 quartier' : `${count} quartiers`;
