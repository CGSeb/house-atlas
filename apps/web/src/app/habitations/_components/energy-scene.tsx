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
  const drawingHeight =
    shape === undefined ? 352 : openBuildingShape(shape).height + 48;
  const scale = Math.min(wide ? 1 : 0.66, (ground - 20) / drawingHeight);
  const placement = { x: width / 2, y: ground, scale };
  const points =
    shape === undefined
      ? { ...energyHousePoints(placement, width), cell: undefined }
      : energyBuildingPoints(shape, placement, width);
  if (points.cell) {
    points.cell.x += (wide ? 10 : 16) / width;
    points.cell.y -= wide ? 7 : 12;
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

function phonePosition(point: DrawingPoint, taken: DrawingPoint[]) {
  const width = FRAME_WIDTH.phone;
  const available = (x: number, y: number) =>
    x >= 30 &&
    x <= width - 30 &&
    y >= 14 &&
    y <= 296 &&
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
  const taken: DrawingPoint[] = [];
  const items: DrawingLegend[] = entries.map((legend) => {
    const id = legend.id;
    const point = wide.points[id] ?? wide.points.roof;
    const phonePoint = phonePosition(
      phone.points[id] ?? phone.points.roof,
      taken,
    );
    taken.push(phonePoint);
    return { ...legend, place: places[id], point, phonePoint };
  });
  return { drawing: { wide, phone }, items };
}
