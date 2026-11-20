import type { RentEstimate } from '@house-atlas/shared';

const MIN_LISTINGS = 30;
const MIN_ADJUSTED_R2 = 0.5;

const SCALES: Record<string, RentEstimate['scale']> = {
  commune: 'commune',
  maille: 'nearbyCommunes',
  EPCI: 'nearbyCommunes',
};

export interface RentRow {
  rentPerSqm: number;
  lowerPerSqm: number;
  upperPerSqm: number;
  scale: string;
  listings: number;
  adjustedR2: number;
}

function reliabilityOf({
  listings,
  adjustedR2,
}: RentRow): RentEstimate['reliability'] {
  if (listings < MIN_LISTINGS) return 'fewListings';
  if (adjustedR2 < MIN_ADJUSTED_R2) return 'poorFit';
  return 'reliable';
}

export function rentEstimate(row: RentRow | undefined): RentEstimate | null {
  const scale = row === undefined ? undefined : SCALES[row.scale];
  if (row === undefined || scale === undefined) return null;
  return {
    rentPerSqm: row.rentPerSqm,
    lowerPerSqm: row.lowerPerSqm,
    upperPerSqm: row.upperPerSqm,
    scale,
    reliability: reliabilityOf(row),
  };
}
