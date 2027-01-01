import {
  BUILDING,
  type BuildingPoint,
  bodyHeight,
  buildingLevels,
  buildingPoints,
  cellBoxes,
  closedFacadeLevels,
  levelTop,
} from '@/lib/building-layout';
import {
  type DrawingPoint,
  type Placement,
  placeTransform,
} from '@/lib/cross-section';
import { BuildingBasement } from './building-basement';
import { BuildingCell, type CellLabel } from './building-cell';
import { ClosedFacade, FlatRoof, placeBuildingPoints } from './closed-building';

interface OpenBuildingShape {
  dwellings: number;
  levels?: number | undefined;
  parking?: number | undefined;
}

interface OpenBuildingProps extends OpenBuildingShape, Placement {
  furnished?: boolean;
  labels?: readonly CellLabel[];
}

const LEDGE = { width: 8, height: 14 };

export function openBuildingShape({
  dwellings,
  levels,
  parking,
}: OpenBuildingShape) {
  const shared = buildingLevels(dwellings, levels);
  const levelCount =
    shared.length === 0 ? closedFacadeLevels(levels) : shared.length;
  return {
    shared,
    levelCount,
    height: bodyHeight(levelCount),
    cells: cellBoxes(shared),
    basement: parking !== undefined,
  };
}

export function openBuildingPoints(
  shape: OpenBuildingShape,
  placement: Placement,
  frameWidth: number,
): Record<BuildingPoint, DrawingPoint> {
  const { height, cells, basement } = openBuildingShape(shape);
  return placeBuildingPoints(
    buildingPoints({
      height,
      halfWidth: BUILDING.halfWidth,
      cell: cells[Math.floor(cells.length / 2)],
      basement,
    }),
    placement,
    frameWidth,
  );
}

function Ledges({ levelCount }: { levelCount: number }) {
  const outer = BUILDING.halfWidth + LEDGE.width;
  return (
    <>
      {Array.from({ length: levelCount }, (_, level) =>
        [-outer, BUILDING.halfWidth].map((x) => (
          <rect
            key={`${level}-${x}`}
            x={x}
            y={levelTop(level) + (BUILDING.cellHeight - LEDGE.height) / 2}
            width={LEDGE.width}
            height={LEDGE.height}
            className="fill-wall-section"
          />
        )),
      )}
    </>
  );
}

function SectionWalls({ height }: { height: number }) {
  return (
    <rect
      data-part="wall"
      x={-BUILDING.halfWidth}
      y={-height}
      width={2 * BUILDING.halfWidth}
      height={height}
      className="fill-wall-section"
    />
  );
}

export function OpenBuilding({
  dwellings,
  levels,
  parking,
  furnished = true,
  labels = [],
  ...placement
}: OpenBuildingProps) {
  const { levelCount, height, cells } = openBuildingShape({
    dwellings,
    levels,
  });
  return (
    <g data-drawing="open-building" transform={placeTransform(placement)}>
      {parking !== undefined && <BuildingBasement parking={parking} />}
      {cells.length === 0 ? (
        <ClosedFacade levels={levelCount} halfWidth={BUILDING.halfWidth} />
      ) : (
        <>
          <Ledges levelCount={levelCount} />
          <SectionWalls height={height} />
          {cells.map((box) => (
            <BuildingCell
              key={box.index}
              box={box}
              furnished={furnished}
              label={labels.find(({ cell }) => cell === box.index)}
            />
          ))}
          <FlatRoof height={height} halfWidth={BUILDING.halfWidth} />
        </>
      )}
    </g>
  );
}
