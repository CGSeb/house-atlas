import { MISSING } from '@/lib/missing-data';

const METERS_PER_LEVEL = 3;

export function heightLabel(height: number | null): string {
  const meters = height === null ? 0 : Math.round(height);
  return meters < 1 ? MISSING.height : `environ ${meters} m`;
}

function estimatedFrom(levelCount: number): string {
  const meters = METERS_PER_LEVEL * levelCount;
  const levels = levelCount === 1 ? 'son niveau' : `ses ${levelCount} niveaux`;
  return `environ ${meters} m, estimée d’après ${levels}`;
}

export function drawnHeightLabel({
  height,
  levelCount,
}: {
  height: number | null;
  levelCount: number | null;
}): string {
  if (height !== null) return heightLabel(height);
  return levelCount === null ? MISSING.height : estimatedFrom(levelCount);
}
