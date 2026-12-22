import type {
  DiagnosisDetails,
  DwellingCollective,
  DwellingBuildingDetails,
} from '@house-atlas/shared';
import { CrossSectionScenery } from '@/components/cross-section-scenery';
import {
  EnergyBuilding,
  EnergyHouse,
  energyBuildingPoints,
  energyHousePoints,
  SHELL_HALF_WIDTH,
} from '@/components/energy-drawings';
import { openBuildingShape } from '@/components/open-building';
import { FRAME_WIDTH, type DrawingPoint } from '@/lib/cross-section';
import type { DrawingLegend, LegendPlace } from '@/lib/drawing-legends';
import { DPE_LETTERS } from '@/lib/energy-labels';
import { energyApartments } from '../_lib/energy-apartments';
import { energyLegends } from '../_lib/energy-legends';

interface Scene {
  details: DiagnosisDetails;
  collective: DwellingCollective | null;
  buildingDetails: DwellingBuildingDetails | null;
  letter: string | null;
}

const places = {
  ventilation: { x: 0.325, y: 61, edge: 'right' },
  window: { x: 0.325, y: 178, edge: 'right' },
  wall: { x: 0.325, y: 283, edge: 'right' },
  floor: { x: 0.325, y: 386, edge: 'right' },
  roof: { x: 0.675, y: 65, edge: 'left' },
  cell: { x: 0.675, y: 201, edge: 'left' },
  heating: { x: 0.675, y: 357, edge: 'left' },
} satisfies Record<string, LegendPlace>;

const PASTILLE_RADIUS = 14;

type Shape = ReturnType<typeof energyApartments>['shape'];

function frame(
  { details: { insulation }, letter }: Scene,
  shape: Shape | undefined,
  size: keyof typeof FRAME_WIDTH,
) {
  const width = FRAME_WIDTH[size];
  const wide = size === 'wide';
  const height = wide ? 452 : 310;
  const ground = wide ? 407 : 280;
  const buildingHeight =
    shape === undefined ? 0 : openBuildingShape(shape).height;
  const drawingHeight = shape === undefined ? 352 : buildingHeight + 48;
  const scale = Math.min(wide ? 1 : 0.66, (ground - 20) / drawingHeight);
  const placement = { x: width / 2, y: ground, scale };
  const points =
    shape === undefined
      ? { ...energyHousePoints(placement, width), cell: undefined }
      : energyBuildingPoints(shape, placement, width);
  if (shape !== undefined) {
    const middle = ground - (buildingHeight * scale) / 2;
    const top = ground - buildingHeight * scale;
    const leftEdge = width / 2 - SHELL_HALF_WIDTH * scale;
    points.roof = {
      x: (width / 2 + 132 * scale) / width,
      y: top - 20 * scale - PASTILLE_RADIUS,
    };
    points.wall = { x: (leftEdge - PASTILLE_RADIUS) / width, y: middle };
    points.window = { x: (leftEdge - PASTILLE_RADIUS) / width, y: middle - 34 };
    points.floor = {
      x: (width / 2 - 84 * scale) / width,
      y: ground + 2 * PASTILLE_RADIUS,
    };
    points.cell = {
      x: (width / 2 + SHELL_HALF_WIDTH * scale + PASTILLE_RADIUS) / width,
      y: middle,
    };
  }
  return {
    points,
    art: null,
    height,
    backdrop: (
      <CrossSectionScenery {...{ width, height, ground }} layers={1}>
        {shape === undefined ? (
          <EnergyHouse
            {...placement}
            insulation={insulation}
            letter={DPE_LETTERS.find((l) => l === letter) ?? null}
          />
        ) : (
          <EnergyBuilding {...placement} {...shape} insulation={insulation} />
        )}
      </CrossSectionScenery>
    ),
  };
}

function separated(
  point: DrawingPoint,
  width: number,
  yLimit: number,
  taken: DrawingPoint[],
): DrawingPoint {
  const available = (x: number, y: number) =>
    x >= 30 &&
    x <= width - 30 &&
    y >= PASTILLE_RADIUS &&
    y <= yLimit &&
    taken.every(
      (p) => Math.abs(p.x * width - x) >= 29 || Math.abs(p.y - y) >= 29,
    );
  const x = point.x * width;
  for (let offset = 0; offset <= 120; offset += 5) {
    for (const [dx, dy] of [
      [0, -offset],
      [0, offset],
      [offset, 0],
      [-offset, 0],
    ] as const) {
      if (available(x + dx, point.y + dy))
        return { x: (x + dx) / width, y: point.y + dy };
    }
  }
  return point;
}

export function energyScene(scene: Scene) {
  const apartments =
    scene.collective === null
      ? null
      : energyApartments(scene.collective, scene.buildingDetails);
  const wide = frame(scene, apartments?.shape, 'wide');
  const phone = frame(scene, apartments?.shape, 'phone');
  const legends = energyLegends(scene.details);
  const entries = apartments?.legend
    ? [apartments.legend, ...legends]
    : legends;
  const takenWide: DrawingPoint[] = [];
  const takenPhone: DrawingPoint[] = [];
  const items: DrawingLegend[] = entries.map((legend) => {
    const id = legend.id;
    const point = separated(
      wide.points[id] ?? wide.points.roof,
      FRAME_WIDTH.wide,
      wide.height - PASTILLE_RADIUS,
      takenWide,
    );
    takenWide.push(point);
    const phonePoint = separated(
      phone.points[id] ?? phone.points.roof,
      FRAME_WIDTH.phone,
      phone.height - PASTILLE_RADIUS,
      takenPhone,
    );
    takenPhone.push(phonePoint);
    return { ...legend, place: places[id], point, phonePoint };
  });
  return { drawing: { wide, phone }, items };
}
