import type { DrawingPoint } from '@/lib/cross-section';

export type Ring = DrawingPoint[];

const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/gi;

const RECTANGLE: Ring[] = [
  [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 4, y: 3 },
    { x: 0, y: 3 },
  ],
];

function ringOf(chunk: string): Ring {
  const numbers = (chunk.match(NUMBER) ?? []).map(Number);
  const ring: Ring = [];
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    ring.push({ x: numbers[index] ?? 0, y: numbers[index + 1] ?? 0 });
  }
  return ring;
}

function parseRings(path: string): Ring[] {
  return path
    .split(/M/i)
    .map(ringOf)
    .filter((ring) => ring.length >= 3 && ringArea(ring) > 0);
}

function ringArea(ring: Ring): number {
  let doubled = 0;
  ring.forEach((point, index) => {
    const next = ring[(index + 1) % ring.length] ?? point;
    doubled += point.x * next.y - next.x * point.y;
  });
  return Math.abs(doubled) / 2;
}

function inRing({ x, y }: DrawingPoint, ring: Ring): boolean {
  let inside = false;
  ring.forEach((start, index) => {
    const end = ring[(index + 1) % ring.length] ?? start;
    const crosses =
      start.y > y !== end.y > y &&
      x < ((end.x - start.x) * (y - start.y)) / (end.y - start.y) + start.x;
    if (crosses) inside = !inside;
  });
  return inside;
}

export function inPiece(point: DrawingPoint, piece: readonly Ring[]): boolean {
  return piece.filter((ring) => inRing(point, ring)).length % 2 === 1;
}

const firstPoint = (ring: Ring): DrawingPoint => ring[0] ?? { x: 0, y: 0 };

function containers(ring: Ring, rings: readonly Ring[]): Ring[] {
  return rings.filter(
    (other) => other !== ring && inRing(firstPoint(ring), other),
  );
}

function pieceArea(piece: readonly Ring[]): number {
  const [outer, ...holes] = piece;
  if (outer === undefined) return 0;
  return holes.reduce((area, hole) => area - ringArea(hole), ringArea(outer));
}

function pieces(rings: readonly Ring[]): Ring[][] {
  const outers = rings.filter(
    (ring) => containers(ring, rings).length % 2 === 0,
  );
  const found = outers.map((outer): Ring[] => [outer]);
  for (const hole of rings.filter((ring) => !outers.includes(ring))) {
    const owner = containers(hole, outers).sort(
      (first, second) => ringArea(first) - ringArea(second),
    )[0];
    found.find(([outer]) => outer === owner)?.push(hole);
  }
  return found;
}

export function largestPiece(path: string | null): Ring[] {
  const found = pieces(path === null ? [] : parseRings(path));
  const largest = found.reduce<Ring[] | undefined>(
    (best, piece) =>
      best === undefined || pieceArea(piece) > pieceArea(best) ? piece : best,
    undefined,
  );
  return largest ?? RECTANGLE;
}
