import {
  type Placement,
  placePoint,
  placeTransform,
} from '@/lib/cross-section';
import { type DpeLetter, ENERGY_COLORS } from '@/lib/energy-labels';
import { BUILDING, levelTop } from '@/lib/building-layout';
import { BuildingCell } from './building-cell';
import { openBuildingShape } from './open-building';
import {
  HouseHeating,
  type Insulation,
  Layer,
  Radiator,
  Vent,
  WindowPane,
} from './energy-drawings.parts';

interface Drawing extends Placement {
  insulation: Insulation;
}
interface House extends Drawing {
  letter: DpeLetter | null;
}
interface Shape {
  dwellings: number;
  levels?: number;
  diagnoses: readonly { cell: number; letter: DpeLetter | null }[];
}

export const SHELL_HALF_WIDTH = 236;

export function energyHousePoints(placement: Placement, frameWidth: number) {
  const point = (x: number, y: number) =>
    placePoint({ x, y }, placement, frameWidth);
  return {
    roof: point(74, -258),
    wall: point(-160, -126),
    floor: point(-34, -12),
    window: point(-170, -160),
    ventilation: point(0, -320),
    heating: point(39, -60),
  };
}

function HouseRoof({
  letter,
  insulation,
}: Pick<House, 'letter' | 'insulation'>) {
  return (
    <>
      <polygon
        points="-220,-206 0,-340 220,-206"
        className="fill-roof stroke-foreground"
        strokeWidth={3}
        style={{ fill: letter === null ? undefined : ENERGY_COLORS[letter] }}
      />
      <path d="M-132 -216L0 -308L132 -216Z" className="fill-facade" />
      <Layer
        insulation={insulation}
        surface="roof"
        d="M-132 -216L0 -308L132 -216"
        outline="M-138 -216L0 -312L138 -216H126L0 -304L-126 -216Z"
      />
      <Vent x={0} y={-352} length={84} />
      <path d="M-11 -270H11L6 -260H-6Z" className="fill-foreground" />
      {letter !== null && (
        <text
          y={-226}
          textAnchor="middle"
          fontSize={34}
          className="fill-foreground font-extrabold"
        >
          {letter}
        </text>
      )}
    </>
  );
}

export function EnergyHouse({ letter, insulation, ...placement }: House) {
  return (
    <g transform={placeTransform(placement)}>
      <rect
        x={-182}
        y={-206}
        width={364}
        height={206}
        className="fill-wall-section"
      />
      <path
        d="M-166 -196H166V-110H-166Z M-166 -100H166V-12H-166Z"
        className="fill-surface-raised"
      />
      <Layer
        insulation={insulation}
        surface="walls"
        d="M-160 -196V-12 M160 -196V-12"
        outline="M-164 -196V-12h8V-196Z M156 -196V-12h8V-196Z"
      />
      <Layer
        insulation={insulation}
        surface="floor"
        d="M-166 -12H166"
        outline="M-166 -16H166v8H-166Z"
      />
      <WindowPane x={-182} y={-182} height={46} />
      <WindowPane x={-182} y={-88} height={46} />
      <path
        d="M152 -90H184V-22H152Z M-60 -110V-158H-50V-110Z"
        className="fill-foreground"
      />
      <rect
        x={-50}
        y={-144}
        width={62}
        height={34}
        rx={4}
        className="fill-furniture"
      />
      <rect
        x={-78}
        y={-54}
        width={76}
        height={34}
        rx={6}
        className="fill-grass"
      />
      <HouseHeating />
      <HouseRoof letter={letter} insulation={insulation} />
    </g>
  );
}

function layout({ dwellings, levels, diagnoses }: Shape) {
  const { cells, height, levelCount } = openBuildingShape({
    dwellings: Math.max(1, dwellings),
    levels,
  });
  const rooms = cells.map((box) => ({
    box,
    diagnosis: diagnoses.find(({ cell }) => cell === box.index),
  }));
  const heater = rooms.findLast(
    ({ diagnosis }) => diagnosis === undefined,
  )?.box;
  return {
    rooms,
    height,
    levelCount,
    heating:
      heater === undefined
        ? { x: 0, y: 25, scale: 0.32 }
        : {
            x: heater.x + heater.width / 2,
            y: heater.y + BUILDING.cellHeight - 14,
            scale: 0.6,
          },
  };
}

export function energyBuildingPoints(
  shape: Shape,
  placement: Placement,
  frameWidth: number,
) {
  const { rooms, height, heating } = layout(shape);
  const room = rooms.find(({ diagnosis }) => diagnosis !== undefined)?.box;
  const point = (x: number, y: number) =>
    placePoint({ x, y }, placement, frameWidth);
  return {
    roof: point(132, -height + 3),
    wall: point(-216, -58),
    floor: point(-84, -6),
    window: point(-224, -37),
    ventilation: point(-156, -height - 26),
    heating: point(heating.x, heating.y),
    cell:
      room && point(room.x + room.width / 2, room.y + BUILDING.cellHeight / 2),
  };
}

function BuildingShell({
  height,
  levelCount,
  insulation,
}: {
  height: number;
  levelCount: number;
  insulation: Insulation;
}) {
  return (
    <>
      <rect
        x={-SHELL_HALF_WIDTH}
        width={2 * SHELL_HALF_WIDTH}
        y={-height}
        height={height}
        className="fill-wall-section"
      />
      <rect
        x={-248}
        y={-height - 20}
        width={496}
        height={20}
        className="fill-foreground"
      />
      <Vent x={-156} y={-height - 48} length={30} />
      <Layer
        insulation={insulation}
        surface="roof"
        d={`M-222 ${-height + 4}H222`}
        outline={`M-222 ${-height + 1}H222v7H-222Z`}
      />
      <Layer
        insulation={insulation}
        surface="walls"
        d={`M-216 ${-height + 10}V-12 M216 ${-height + 10}V-12`}
        outline={`M-220 -12V${-height + 10}h8V-12Z M212 -12V${-height + 10}h8V-12Z`}
      />
      <Layer
        insulation={insulation}
        surface="floor"
        d="M-222 -6H222"
        outline="M-222 -10H222v8H-222Z"
      />
      {Array.from({ length: levelCount }, (_, level) => (
        <g key={level}>
          <WindowPane x={-238} y={levelTop(level) + 11} height={28} />
          <WindowPane x={210} y={levelTop(level) + 11} height={28} />
        </g>
      ))}
    </>
  );
}

export function EnergyBuilding(props: Drawing & Shape) {
  const { rooms, height, levelCount, heating } = layout(props);
  return (
    <g transform={placeTransform(props)}>
      <BuildingShell
        height={height}
        levelCount={levelCount}
        insulation={props.insulation}
      />
      {rooms.map(({ box, diagnosis }) => (
        <BuildingCell
          key={box.index}
          box={box}
          furnished={diagnosis?.letter === null}
          label={
            diagnosis?.letter
              ? { cell: box.index, letter: diagnosis.letter }
              : undefined
          }
        />
      ))}
      <Radiator {...heating} />
    </g>
  );
}
