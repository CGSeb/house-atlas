import {
  BUILDING,
  type CellBox,
  bodyHeight,
  buildingLevels,
  buildingPoints,
  cellBoxes,
  closedFacadeLevels,
} from '@/lib/building-layout';
import {
  type DrawingPoint,
  FRAME_WIDTH,
  type Placement,
  placePoint,
} from '@/lib/cross-section';
import { CrossSectionScenery, sceneryPoints } from './cross-section-scenery';
import { OpenBuilding } from './open-building';
import { OpenHouse, openHousePoints } from './open-house';
import { StopSign, stopSignPoints } from './stop-sign';

export type SceneBuilding =
  | { kind: 'house' }
  | { kind: 'building'; dwellings: number; levels?: number | undefined };

export type SceneFraming = 'wide' | 'phone';

export type FirstTabScenePoint = 'roof' | 'wall' | 'room' | 'stop' | 'soil';

interface FirstTabSceneProps {
  building: SceneBuilding;
  framing: SceneFraming;
  line?: string | undefined;
  cracks?: boolean;
}

export const FIRST_TAB_FRAMES = {
  wide: {
    width: FRAME_WIDTH.wide,
    height: 600,
    ground: 400,
    sky: 60,
    buildingX: 520,
    houseScale: 1,
    buildingScale: 1,
    stop: { x: 880, scale: 1 },
    soilX: 0.3,
  },
  phone: {
    width: FRAME_WIDTH.phone,
    height: 320,
    ground: 190,
    sky: 24,
    buildingX: 160,
    houseScale: 0.5,
    buildingScale: 0.6,
    stop: { x: 355, scale: 0.6 },
    soilX: 0.35,
  },
} as const;

const GRASS_MIDDLE = 7;

type Frame = (typeof FIRST_TAB_FRAMES)[SceneFraming];

function buildingShape(dwellings: number, levels: number | undefined) {
  const shared = buildingLevels(dwellings, levels);
  const levelCount =
    shared.length === 0 ? closedFacadeLevels(levels) : shared.length;
  return { shared, height: bodyHeight(levelCount) };
}

function placement(building: SceneBuilding, frame: Frame): Placement {
  const at = { x: frame.buildingX, y: frame.ground + GRASS_MIDDLE };
  if (building.kind === 'house') return { ...at, scale: frame.houseScale };
  const { height } = buildingShape(building.dwellings, building.levels);
  const room = frame.ground - frame.sky;
  return {
    ...at,
    scale: Math.min(frame.buildingScale, room / (height + BUILDING.roofHeight)),
  };
}

function middleCell(
  cells: readonly CellBox[],
  height: number,
): CellBox | undefined {
  const distance = (cell: CellBox) =>
    Math.hypot(
      cell.x + cell.width / 2,
      cell.y + BUILDING.cellHeight / 2 + height / 2,
    );
  return cells.reduce<CellBox | undefined>(
    (best, cell) =>
      best === undefined || distance(cell) < distance(best) ? cell : best,
    undefined,
  );
}

function buildingLocalPoints(
  dwellings: number,
  levels: number | undefined,
): Record<'roof' | 'wall' | 'room', DrawingPoint> {
  const { shared, height } = buildingShape(dwellings, levels);
  const points = buildingPoints({
    height,
    halfWidth: BUILDING.halfWidth,
    cell: middleCell(cellBoxes(shared), height),
    basement: false,
  });
  return {
    roof: { x: BUILDING.halfWidth / 2, y: points.roof.y },
    wall: points.wall,
    room: points.cell,
  };
}

function drawingPoints(
  building: SceneBuilding,
  frame: Frame,
): Record<'roof' | 'wall' | 'room', DrawingPoint> {
  const placed = placement(building, frame);
  if (building.kind === 'house') {
    const { roof, wall, room } = openHousePoints(placed, frame.width);
    return { roof, wall, room };
  }
  const local = buildingLocalPoints(building.dwellings, building.levels);
  return {
    roof: placePoint(local.roof, placed, frame.width),
    wall: placePoint(local.wall, placed, frame.width),
    room: placePoint(local.room, placed, frame.width),
  };
}

function stopPlacement(frame: Frame): Placement {
  return { ...frame.stop, y: frame.ground + GRASS_MIDDLE };
}

export function firstTabScenePoints(
  building: SceneBuilding,
  framing: SceneFraming,
): Record<FirstTabScenePoint, DrawingPoint> {
  const frame = FIRST_TAB_FRAMES[framing];
  const { soil } = sceneryPoints(frame);
  return {
    ...drawingPoints(building, frame),
    stop: stopSignPoints(stopPlacement(frame), frame.width).stop,
    soil: { x: frame.soilX, y: soil.y },
  };
}

export function FirstTabScene({
  building,
  framing,
  line,
  cracks = false,
}: FirstTabSceneProps) {
  const frame = FIRST_TAB_FRAMES[framing];
  const placed = placement(building, frame);
  return (
    <CrossSectionScenery
      width={frame.width}
      height={frame.height}
      ground={frame.ground}
      layers={2}
      cracks={cracks}
    >
      {building.kind === 'house' ? (
        <OpenHouse {...placed} />
      ) : (
        <OpenBuilding
          {...placed}
          dwellings={building.dwellings}
          levels={building.levels}
        />
      )}
      <StopSign {...stopPlacement(frame)} text={line ?? ''} />
    </CrossSectionScenery>
  );
}
