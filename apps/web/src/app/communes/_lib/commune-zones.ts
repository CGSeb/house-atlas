import type { Commune, Territory } from '@house-atlas/shared';

type Zone = NonNullable<Territory['outline']>['zones'][number];

type CommuneNeighbourhood = Commune['neighbourhoods'][number];

const COMMUNE_CODE_LENGTH = 5;

export const communeCodeOf = (zone: Pick<Zone, 'code'>): string =>
  zone.code.slice(0, COMMUNE_CODE_LENGTH);

export function zonesOf(code: string, zones: readonly Zone[]): Zone[] {
  return zones.filter((zone) => communeCodeOf(zone) === code);
}

export const joinedPath = (zones: readonly Zone[]): string =>
  zones.map(({ path }) => path).join(' ');

export function wholeCommuneOf({
  neighbourhoods,
}: Pick<Commune, 'neighbourhoods'>): CommuneNeighbourhood | null {
  const [only, ...others] = neighbourhoods;
  return only?.kind === 'wholeCommune' && others.length === 0 ? only : null;
}
