import {
  BUILDING,
  type BuildingPoint,
  bodyHeight,
  buildingPoints,
  levelTop,
} from '@/lib/building-layout';
import {
  type DrawingPoint,
  type Placement,
  placePoint,
  placeTransform,
} from '@/lib/cross-section';

const CLOSED_LEVELS = 3;
const CLOSED_HALF_WIDTH = 160;
const WINDOW = { width: 32, height: 30, top: 10 };
const DOOR = { width: 32, height: 46 };

export function placeBuildingPoints(
  local: Record<BuildingPoint, DrawingPoint>,
  placement: Placement,
  frameWidth: number,
): Record<BuildingPoint, DrawingPoint> {
  const place = (point: DrawingPoint) =>
    placePoint(point, placement, frameWidth);
  return {
    roof: place(local.roof),
    wall: place(local.wall),
    cell: place(local.cell),
    upperFacade: place(local.upperFacade),
    lowerFacade: place(local.lowerFacade),
    basement: place(local.basement),
  };
}

export function closedBuildingPoints(
  placement: Placement,
  frameWidth: number,
): Record<BuildingPoint, DrawingPoint> {
  return placeBuildingPoints(
    buildingPoints({
      height: bodyHeight(CLOSED_LEVELS),
      halfWidth: CLOSED_HALF_WIDTH,
      basement: false,
    }),
    placement,
    frameWidth,
  );
}

export function FlatRoof({
  height,
  halfWidth,
}: {
  height: number;
  halfWidth: number;
}) {
  return (
    <rect
      data-part="roof"
      x={-halfWidth - BUILDING.roofOverhang}
      y={-height - BUILDING.roofHeight}
      width={2 * (halfWidth + BUILDING.roofOverhang)}
      height={BUILDING.roofHeight}
      className="fill-foreground"
    />
  );
}

function windowCentres(halfWidth: number): number[] {
  const count = 2 * Math.max(1, Math.round(halfWidth / 90));
  const spacing = (2 * halfWidth) / count;
  return Array.from(
    { length: count },
    (_, index) => -halfWidth + (index + 0.5) * spacing,
  );
}

export function ClosedFacade({
  levels,
  halfWidth,
}: {
  levels: number;
  halfWidth: number;
}) {
  const height = bodyHeight(levels);
  const centres = windowCentres(halfWidth);
  return (
    <g data-part="facade">
      <rect
        data-part="wall"
        x={-halfWidth}
        y={-height}
        width={2 * halfWidth}
        height={height}
        className="fill-facade"
      />
      {Array.from({ length: levels }, (_, level) =>
        centres.map((centre) => (
          <rect
            key={`${level}-${centre}`}
            data-part="window"
            x={centre - WINDOW.width / 2}
            y={levelTop(level) + WINDOW.top}
            width={WINDOW.width}
            height={WINDOW.height}
            strokeWidth={3}
            className="fill-surface-raised stroke-foreground"
          />
        )),
      )}
      <rect
        data-part="door"
        x={-DOOR.width / 2}
        y={-DOOR.height}
        width={DOOR.width}
        height={DOOR.height}
        className="fill-foreground"
      />
      <FlatRoof height={height} halfWidth={halfWidth} />
    </g>
  );
}

export function ClosedBuilding(placement: Placement) {
  return (
    <g data-drawing="closed-building" transform={placeTransform(placement)}>
      <ClosedFacade levels={CLOSED_LEVELS} halfWidth={CLOSED_HALF_WIDTH} />
    </g>
  );
}
