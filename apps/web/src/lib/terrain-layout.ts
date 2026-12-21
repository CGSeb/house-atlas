import type { DrawingPoint } from '@/lib/cross-section';
import { type Ring, inPiece, largestPiece } from '@/lib/terrain-shape';

export const TERRAIN_FRAME = { width: 600, height: 440 } as const;

export const TERRAIN_DEPTH = { grass: 8, soil: 40 } as const;

export const TERRAIN_HOUSE = { halfWidth: 11, wall: 14, roof: 10 } as const;

export const TERRAIN_BUILDING = { halfWidth: 11, height: 30 } as const;

const MAX_HOUSES = 15;
const TILT = 0.6;
const MARGIN = { side: 24, top: 48, bottom: 16 } as const;
const INSET = 6;
const MIN_GAP = 30;
const GRID_STEPS = [32, 64, 128] as const;
const PASTILLE_DIAMETER = 28;

export interface TerrainLayout {
  piece: Ring[];
  houses: DrawingPoint[];
  building: DrawingPoint;
}

interface Box {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

function boxOf(ring: Ring): Box {
  const xs = ring.map(({ x }) => x);
  const ys = ring.map(({ y }) => y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return {
    minX,
    minY,
    width: Math.max(...xs) - minX,
    height: Math.max(...ys) - minY,
  };
}

function project(piece: readonly Ring[]): Ring[] {
  const box = boxOf(piece[0] ?? []);
  const room = {
    width: TERRAIN_FRAME.width - 2 * MARGIN.side,
    height:
      TERRAIN_FRAME.height - MARGIN.top - MARGIN.bottom - TERRAIN_DEPTH.soil,
  };
  const scale = Math.min(
    room.width / box.width,
    room.height / (box.height * TILT),
  );
  const left = MARGIN.side + (room.width - box.width * scale) / 2;
  const top = MARGIN.top + (room.height - box.height * TILT * scale) / 2;
  return piece.map((ring) =>
    ring.map(({ x, y }) => ({
      x: left + (x - box.minX) * scale,
      y: top + (y - box.minY) * TILT * scale,
    })),
  );
}

function footprint({ x, y }: DrawingPoint, strict: boolean): DrawingPoint[] {
  const { halfWidth, wall, roof } = TERRAIN_HOUSE;
  const base = [
    { x: x - halfWidth, y },
    { x, y },
    { x: x + halfWidth, y },
  ];
  if (!strict) return base;
  const reach = halfWidth + INSET;
  return [
    ...base,
    { x: x - reach, y: y + INSET },
    { x: x + reach, y: y + INSET },
    { x: x - reach, y: y - wall - roof },
    { x: x + reach, y: y - wall - roof },
  ];
}

function candidates(piece: Ring[], steps: number, strict: boolean) {
  const box = boxOf(piece[0] ?? []);
  const step = Math.max(box.width, box.height) / steps;
  const found: DrawingPoint[] = [];
  for (let y = box.minY + step / 2; y < box.minY + box.height; y += step) {
    for (let x = box.minX + step / 2; x < box.minX + box.width; x += step) {
      const point = { x, y };
      if (footprint(point, strict).every((spot) => inPiece(spot, piece))) {
        found.push(point);
      }
    }
  }
  return found;
}

function spots(piece: Ring[]): DrawingPoint[] {
  for (const strict of [true, false]) {
    for (const steps of GRID_STEPS) {
      const found = candidates(piece, steps, strict);
      if (found.length >= 2) return found;
    }
  }
  return candidates(piece, GRID_STEPS[GRID_STEPS.length - 1] ?? 1, false);
}

const distance = (first: DrawingPoint, second: DrawingPoint): number =>
  Math.hypot(first.x - second.x, first.y - second.y);

function nearest(points: DrawingPoint[], target: DrawingPoint): DrawingPoint {
  return points.reduce((best, point) =>
    distance(point, target) < distance(best, target) ? point : best,
  );
}

function spread(found: DrawingPoint[], first: DrawingPoint): DrawingPoint[] {
  const chosen = [first];
  while (chosen.length < MAX_HOUSES + 1) {
    let best: { point: DrawingPoint; gap: number } | undefined;
    for (const point of found) {
      const gap = Math.min(...chosen.map((other) => distance(point, other)));
      if (best === undefined || gap > best.gap) best = { point, gap };
    }
    if (best === undefined || best.gap === 0) break;
    if (best.gap < MIN_GAP && chosen.length >= 2) break;
    chosen.push(best.point);
  }
  return chosen;
}

function centre(points: DrawingPoint[]): DrawingPoint {
  const sum = points.reduce(
    (total, { x, y }) => ({ x: total.x + x, y: total.y + y }),
    { x: 0, y: 0 },
  );
  return { x: sum.x / points.length, y: sum.y / points.length };
}

function insideSpots(piece: readonly Ring[], steps: number): DrawingPoint[] {
  const box = boxOf(piece[0] ?? []);
  const step = Math.max(box.width, box.height) / steps;
  const found: DrawingPoint[] = [];
  for (let y = box.minY + step / 2; y < box.minY + box.height; y += step) {
    for (let x = box.minX + step / 2; x < box.minX + box.width; x += step) {
      if (inPiece({ x, y }, piece)) found.push({ x, y });
    }
  }
  return found;
}

function farthestFrom(
  spots: readonly DrawingPoint[],
  target: DrawingPoint,
): DrawingPoint {
  return spots.reduce((best, spot) =>
    distance(spot, target) > distance(best, target) ? spot : best,
  );
}

function houseMarker(
  piece: readonly Ring[],
  building: DrawingPoint,
): DrawingPoint {
  const [outer = []] = piece;
  const box = boxOf(outer);
  if (box.width >= PASTILLE_DIAMETER && box.height >= PASTILLE_DIAMETER) {
    const spots = insideSpots(piece, GRID_STEPS.at(-1) ?? 1);
    if (spots.length > 0) return farthestFrom(spots, building);
  }
  return {
    x: box.minX - PASTILLE_DIAMETER / 2,
    y: box.minY - PASTILLE_DIAMETER / 2,
  };
}

export function terrainLayout(path: string | null): TerrainLayout {
  const piece = project(largestPiece(path));
  const found = spots(piece);
  const outer = piece[0] ?? [];
  const middle = centre(found.length > 0 ? found : outer);
  if (found.length === 0) return { piece, houses: [], building: middle };
  const [building = middle, ...houses] = spread(found, nearest(found, middle));
  return { piece, houses, building };
}

export function terrainPoints(path: string | null): {
  house: DrawingPoint;
  building: DrawingPoint;
} {
  const { piece, houses, building } = terrainLayout(path);
  const [drawn] = houses;
  const house =
    drawn === undefined
      ? houseMarker(piece, building)
      : { x: drawn.x, y: drawn.y - TERRAIN_HOUSE.wall / 2 };
  const share = ({ x, y }: DrawingPoint): DrawingPoint => ({
    x: x / TERRAIN_FRAME.width,
    y: y / TERRAIN_FRAME.height,
  });
  return {
    house: share(house),
    building: share({
      x: building.x,
      y: building.y - TERRAIN_BUILDING.height / 2,
    }),
  };
}
