import type { LegendRow } from './drawing-legends';

export const categories = {
  transport: 'Transports',
  education: 'Éducation',
  health: 'Santé',
  shops: 'Commerces et services',
} as const;
export type Category = keyof typeof categories;
type Caption = Pick<LegendRow, 'id' | 'name' | 'value' | 'explanation'>;
export type Service = Caption & {
  longName: string;
  metres: number;
  category: Category;
} & (
    | { kind: 'stop' | 'station'; lines: readonly string[] }
    | { kind: 'rail' | 'school' | 'health' | 'shop' }
  );
export type Cable = Caption & { dashed: boolean };
export type Notes = Partial<Record<Category, readonly string[]>>;

export const bands = [
  { label: 'Moins de 250 m', start: 0.15, width: 0.15, sky: 'bg-sky' },
  { label: '250 à 500 m', start: 0.3, width: 0.15, sky: 'bg-sky/80' },
  { label: '500 m à 1 km', start: 0.45, width: 0.275, sky: 'bg-sky/55' },
  { label: 'Plus de 1 km', start: 0.725, width: 0.275, sky: 'bg-sky/35' },
] as const;
export function distanceBand(metres: number) {
  if (metres >= 1000) return 3;
  const tens = Math.round(metres / 10);
  if (tens < 25) return 0;
  return tens < 50 ? 1 : 2;
}

export function nearestFirst<T extends { metres: number }>(
  items: readonly T[],
) {
  return items.toSorted((a, b) => a.metres - b.metres);
}

export function streetRows<T extends { metres: number }>(
  services: readonly T[],
  spacious: boolean,
) {
  const groups = bands.map((band, index) => ({
    ...band,
    capacity: index < 2 ? 1 : spacious ? 3 : 2,
    services: nearestFirst(
      services.filter((service) => distanceBand(service.metres) === index),
    ),
  }));
  const count = Math.max(
    1,
    ...groups.map((group) => Math.ceil(group.services.length / group.capacity)),
  );
  return Array.from({ length: count }, (_, row) =>
    groups.map(({ services: items, capacity, ...band }) => ({
      ...band,
      items: items.slice(row * capacity, (row + 1) * capacity),
    })),
  );
}
