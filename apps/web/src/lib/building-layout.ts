import type { DrawingPoint } from './cross-section';

const MAX_DWELLINGS = 80;
const MAX_LEVELS = 10;
const MAX_PARKING = 80;

const MAX_CELLS_PER_LEVEL = 10;
const CELLS_PER_DEFAULT_LEVEL = 5;
const SMALL_PARKING = 22;
const SMALL_PARKING_ROW = 11;
const LARGE_PARKING_ROW = 20;
const MIN_PARKING_ROWS = 2;

function clampCount(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function levelCount(cells: number, levels: number | undefined): number {
  const fewest = Math.ceil(cells / MAX_CELLS_PER_LEVEL);
  const wanted =
    levels === undefined
      ? Math.ceil(cells / CELLS_PER_DEFAULT_LEVEL)
      : clampCount(levels, 1, MAX_LEVELS);
  return Math.max(fewest, Math.min(wanted, cells, MAX_LEVELS));
}

export function buildingLevels(dwellings: number, levels?: number): number[] {
  const cells = clampCount(dwellings, 0, MAX_DWELLINGS);
  if (cells === 0) return [];
  const count = levelCount(cells, levels);
  const base = Math.floor(cells / count);
  const fuller = cells % count;
  return Array.from({ length: count }, (_, level) =>
    level >= count - fuller ? base + 1 : base,
  );
}

export function closedFacadeLevels(levels?: number): number {
  return levels === undefined ? 3 : clampCount(levels, 1, MAX_LEVELS);
}

export interface ParkingGrid {
  places: number;
  columns: number;
  rows: number;
}

export function parkingGrid(parking: number): ParkingGrid {
  const places = clampCount(parking, 1, MAX_PARKING);
  const columns =
    places <= SMALL_PARKING ? SMALL_PARKING_ROW : LARGE_PARKING_ROW;
  return {
    places,
    columns,
    rows: Math.max(MIN_PARKING_ROWS, Math.ceil(places / columns)),
  };
}

export const BUILDING = {
  halfWidth: 220,
  wall: 10,
  gap: 6,
  cellHeight: 50,
  base: 12,
  cap: 10,
  roofOverhang: 12,
  roofHeight: 16,
} as const;

export const BASEMENT = {
  halfWidth: 250,
  top: 8,
  height: 150,
  wall: 10,
} as const;

export function bodyHeight(levels: number): number {
  return (
    BUILDING.base +
    levels * BUILDING.cellHeight +
    Math.max(0, levels - 1) * BUILDING.gap +
    BUILDING.cap
  );
}

export function levelTop(level: number): number {
  return (
    -BUILDING.base - (level + 1) * BUILDING.cellHeight - level * BUILDING.gap
  );
}

export interface CellBox {
  index: number;
  x: number;
  y: number;
  width: number;
}

const INNER_WIDTH = 2 * (BUILDING.halfWidth - BUILDING.wall);

function levelCells(level: number, count: number, first: number): CellBox[] {
  const width = (INNER_WIDTH - (count - 1) * BUILDING.gap) / count;
  return Array.from({ length: count }, (_, column) => ({
    index: first + column,
    x: -BUILDING.halfWidth + BUILDING.wall + column * (width + BUILDING.gap),
    y: levelTop(level),
    width,
  }));
}

export function cellBoxes(levels: readonly number[]): CellBox[] {
  const fromTop = levels.map((count, level) => ({ count, level })).reverse();
  let first = 0;
  return fromTop.flatMap(({ count, level }) => {
    const cells = levelCells(level, count, first);
    first += count;
    return cells;
  });
}

export type BuildingPoint =
  'roof' | 'wall' | 'cell' | 'upperFacade' | 'lowerFacade' | 'basement';

interface BuildingShape {
  height: number;
  halfWidth: number;
  cell?: CellBox | undefined;
  basement: boolean;
}

export function buildingPoints({
  height,
  halfWidth,
  cell,
  basement,
}: BuildingShape): Record<BuildingPoint, DrawingPoint> {
  return {
    roof: { x: 0, y: -height - BUILDING.roofHeight / 2 },
    wall: { x: -halfWidth + BUILDING.wall / 2, y: -height / 2 },
    cell:
      cell === undefined
        ? { x: 0, y: -height / 2 }
        : {
            x: cell.x + cell.width / 2,
            y: cell.y + BUILDING.cellHeight / 2,
          },
    upperFacade: { x: halfWidth - BUILDING.wall / 2, y: -height * 0.7 },
    lowerFacade: { x: halfWidth - BUILDING.wall / 2, y: -height * 0.3 },
    basement: basement
      ? { x: 0, y: BASEMENT.top + BASEMENT.height / 2 }
      : { x: -halfWidth - 20, y: 0 },
  };
}

export function svgNumber(value: number): number {
  return Math.round(value * 100) / 100;
}
